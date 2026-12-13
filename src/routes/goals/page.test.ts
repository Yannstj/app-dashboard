import { render, screen, waitFor, within } from '@testing-library/svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { user } from '#lib/shared/testing/bits-ui.ts';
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

describe('Goals & Vision Boards page', () => {
	it('groups goals by horizon with their status', async () => {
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

	it('creates a goal in the horizon of the chosen gallery', async () => {
		stubBackend([]);
		render(Page);

		const longTerm = (await screen.findByRole('heading', { name: 'Long-Term Goals' })).closest(
			'section'
		)!;
		await user.click(within(longTerm).getByRole('button', { name: 'New goal' }));
		await user.type(await screen.findByLabelText('Title'), 'Apprendre le piano');
		await user.click(screen.getByRole('button', { name: 'Save' }));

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

	it('edits the status of an existing goal', async () => {
		stubBackend();
		render(Page);

		await user.click(await screen.findByRole('button', { name: 'Edit Voyager' }));
		await user.selectOptions(await screen.findByLabelText('Status'), 'accomplished');
		await user.click(screen.getByRole('button', { name: 'Save' }));

		await waitFor(() => expect(requestsOf('PUT')).toHaveLength(1));
		expect(fetchStub.mock.calls.find(([, init]) => init?.method === 'PUT')![0]).toContain(
			'/goals/g2'
		);
		expect(JSON.parse(requestsOf('PUT')[0][1].body)).toMatchObject({
			horizon: 'long_term',
			status: 'accomplished'
		});
	});

	it('moves a goal to the other horizon', async () => {
		stubBackend();
		render(Page);

		await user.click(await screen.findByRole('button', { name: 'Edit Voyager' }));
		await user.selectOptions(await screen.findByLabelText('Horizon'), 'short_term');
		await user.click(screen.getByRole('button', { name: 'Save' }));

		await waitFor(() => expect(requestsOf('PUT')).toHaveLength(1));
		expect(JSON.parse(requestsOf('PUT')[0][1].body)).toMatchObject({ horizon: 'short_term' });
	});

	it('deletes a goal after confirmation', async () => {
		stubBackend();
		render(Page);

		await user.click(await screen.findByRole('button', { name: 'Edit Voyager' }));
		await user.click(await screen.findByRole('button', { name: 'Delete' }));
		await user.click(await screen.findByRole('button', { name: 'Delete' }));

		await waitFor(() => expect(requestsOf('DELETE')).toHaveLength(1));
		expect(requestsOf('DELETE')[0][0]).toContain('/goals/g2');
		await waitFor(() => expect(screen.queryByText('🌍 Voyager')).not.toBeInTheDocument());
	});
});
