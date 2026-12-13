import { render, screen, waitFor, within } from '@testing-library/svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { user } from '#lib/testing/open-menu.ts';
import Page from './+page.svelte';

const fetchStub = vi.fn();
const respond = (status: number, body?: unknown) =>
	new Response(body === undefined ? null : JSON.stringify(body), { status });

const shortGoal = {
	id: 'g1',
	horizon: 'short_term',
	emoji: '🏠',
	title: 'Acheter un appartement',
	imageUrl: '',
	status: 'in_process'
};
const longGoal = {
	id: 'g2',
	horizon: 'long_term',
	emoji: '🌍',
	title: 'Voyager',
	imageUrl: '',
	status: 'not_started'
};

function stubBackend(goals: unknown[] = [shortGoal, longGoal]) {
	fetchStub.mockImplementation(async (url: string, init?: RequestInit) => {
		const route = `${init?.method ?? 'GET'} ${new URL(url).pathname}`;
		if (route === 'GET /goals') return respond(200, goals);
		if (route === 'GET /vision-board-images') return respond(200, []);
		return respond(
			route === 'POST /goals' ? 201 : 204,
			route === 'POST /goals' ? { id: 'g3' } : undefined
		);
	});
}

const requestsOf = (method: string) =>
	fetchStub.mock.calls.filter(([, init]) => init?.method === method);

beforeEach(() => vi.stubGlobal('fetch', fetchStub));
afterEach(() => {
	fetchStub.mockReset();
	vi.unstubAllGlobals();
});

describe('page Goals & Vision Boards', () => {
	it('range les objectifs par horizon avec leur statut', async () => {
		stubBackend();
		render(Page);

		const shortTerm = (await screen.findByRole('heading', { name: 'Short-Term Goals' })).closest(
			'section'
		)!;
		const longTerm = screen.getByRole('heading', { name: 'Long-Term Goals' }).closest('section')!;

		expect(await within(shortTerm).findByText('🏠 Acheter un appartement')).toBeInTheDocument();
		expect(within(shortTerm).getByText('In Process')).toBeInTheDocument();
		expect(within(longTerm).getByText('🌍 Voyager')).toBeInTheDocument();
		expect(within(shortTerm).queryByText('🌍 Voyager')).not.toBeInTheDocument();
	});

	it('crée un objectif dans l’horizon de la galerie choisie', async () => {
		stubBackend([]);
		render(Page);

		const longTerm = (await screen.findByRole('heading', { name: 'Long-Term Goals' })).closest(
			'section'
		)!;
		await user.click(within(longTerm).getByRole('button', { name: 'Nouvel objectif' }));
		await user.type(await screen.findByLabelText('Titre'), 'Apprendre le piano');
		await user.click(screen.getByRole('button', { name: 'Enregistrer' }));

		await waitFor(() =>
			expect(JSON.parse(requestsOf('POST')[0][1].body)).toEqual({
				horizon: 'long_term',
				emoji: '',
				title: 'Apprendre le piano',
				imageUrl: '',
				status: 'not_started'
			})
		);
	});

	it('modifie le statut d’un objectif existant', async () => {
		stubBackend();
		render(Page);

		await user.click(await screen.findByRole('button', { name: 'Modifier Voyager' }));
		await user.selectOptions(await screen.findByLabelText('Statut'), 'accomplished');
		await user.click(screen.getByRole('button', { name: 'Enregistrer' }));

		await waitFor(() => expect(requestsOf('PUT')).toHaveLength(1));
		expect(fetchStub.mock.calls.find(([, init]) => init?.method === 'PUT')![0]).toContain(
			'/goals/g2'
		);
		expect(JSON.parse(requestsOf('PUT')[0][1].body)).toMatchObject({
			horizon: 'long_term',
			status: 'accomplished'
		});
	});

	it('déplace un objectif vers l’autre horizon', async () => {
		stubBackend();
		render(Page);

		await user.click(await screen.findByRole('button', { name: 'Modifier Voyager' }));
		await user.selectOptions(await screen.findByLabelText('Horizon'), 'short_term');
		await user.click(screen.getByRole('button', { name: 'Enregistrer' }));

		await waitFor(() => expect(requestsOf('PUT')).toHaveLength(1));
		expect(JSON.parse(requestsOf('PUT')[0][1].body)).toMatchObject({ horizon: 'short_term' });
	});

	it('supprime un objectif après confirmation', async () => {
		stubBackend();
		render(Page);

		await user.click(await screen.findByRole('button', { name: 'Modifier Voyager' }));
		await user.click(await screen.findByRole('button', { name: 'Supprimer' }));
		await user.click(await screen.findByRole('button', { name: 'Supprimer' }));

		await waitFor(() => expect(requestsOf('DELETE')).toHaveLength(1));
		expect(requestsOf('DELETE')[0][0]).toContain('/goals/g2');
		await waitFor(() => expect(screen.queryByText('🌍 Voyager')).not.toBeInTheDocument());
	});
});
