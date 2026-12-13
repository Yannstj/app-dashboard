import { render, screen, waitFor, within } from '@testing-library/svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { user } from '#lib/testing/open-menu.ts';
import Page from './+page.svelte';

const fetchStub = vi.fn();
const respond = (status: number, body?: unknown) =>
	new Response(body === undefined ? null : JSON.stringify(body), { status });

const book = (overrides: Record<string, unknown>) => ({
	id: 'b1',
	title: 'Livre',
	author: '',
	coverUrl: '',
	genre: '',
	rating: 0,
	finishedOn: null,
	review: '',
	...overrides
});

const books = [
	book({
		id: 'b1',
		title: 'Things We Never Got Over',
		author: 'Lucy Score',
		genre: 'Romance',
		rating: 4,
		finishedOn: '2026-03-14'
	}),
	book({ id: 'b2', title: 'Fourth Wing', finishedOn: '2026-03-30' }),
	book({ id: 'b3', title: 'Ancien', finishedOn: '2025-12-31' }),
	book({ id: 'b4', title: 'À lire' })
];

function stubBackend() {
	fetchStub.mockImplementation(async (url: string, init?: RequestInit) => {
		const route = `${init?.method ?? 'GET'} ${new URL(url).pathname}`;
		if (route === 'GET /books') return respond(200, books);
		if (route === 'GET /reading-list-items') return respond(200, []);
		return route === 'POST /books' ? respond(201, { id: 'b5' }) : respond(204);
	});
}

const requestsOf = (method: string) =>
	fetchStub.mock.calls.filter(([, init]) => init?.method === method);

beforeEach(() => {
	vi.stubGlobal('fetch', fetchStub);
	vi.useFakeTimers({ toFake: ['Date'] });
	vi.setSystemTime(new Date(2026, 11, 13));
});
afterEach(() => {
	vi.useRealTimers();
	fetchStub.mockReset();
	vi.unstubAllGlobals();
});

describe('page Book', () => {
	it('compte les livres terminés dans l’année affichée et change d’année', async () => {
		stubBackend();
		render(Page);

		await screen.findByText('Things We Never Got Over', { selector: 'span' });
		expect(screen.getByText('2026')).toBeInTheDocument();
		expect(screen.getByText('2', { selector: 'p' })).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Année précédente' }));

		expect(screen.getByText('2025')).toBeInTheDocument();
		expect(screen.getByText('1', { selector: 'p' })).toBeInTheDocument();
	});

	it('place chaque livre terminé dans la carte de son mois', async () => {
		stubBackend();
		render(Page);

		const march = (await screen.findByRole('heading', { name: 'March Reads' })).parentElement!;
		expect(await within(march).findByText('Things We Never Got Over')).toBeInTheDocument();
		expect(within(march).getByText('Fourth Wing')).toBeInTheDocument();
		const december = screen.getByRole('heading', { name: 'December Reads' }).parentElement!;
		expect(within(december).queryByRole('listitem')).not.toBeInTheDocument();
	});

	it('affiche la fiche d’un livre dans Book Reviews', async () => {
		stubBackend();
		render(Page);

		const card = await screen.findByRole('button', { name: 'Modifier Things We Never Got Over' });
		expect(card).toHaveTextContent('Lucy Score');
		expect(card).toHaveTextContent('Romance');
		expect(within(card).getByLabelText('4 sur 5')).toBeInTheDocument();
	});

	it('crée un livre pas encore lu', async () => {
		stubBackend();
		render(Page);

		await user.click(await screen.findByRole('button', { name: 'Nouveau livre' }));
		await user.type(await screen.findByLabelText('Titre'), 'Orgueil et Préjugés');
		await user.click(screen.getByRole('button', { name: 'Enregistrer' }));

		await waitFor(() =>
			expect(JSON.parse(requestsOf('POST')[0][1].body)).toEqual({
				title: 'Orgueil et Préjugés',
				author: '',
				coverUrl: '',
				genre: '',
				rating: 0,
				finishedOn: null,
				review: ''
			})
		);
	});

	it('modifie la date de fin d’un livre', async () => {
		stubBackend();
		render(Page);

		await user.click(await screen.findByRole('button', { name: 'Modifier À lire' }));
		await user.type(await screen.findByLabelText('Fini le'), '2026-12-01');
		await user.click(screen.getByRole('button', { name: 'Enregistrer' }));

		await waitFor(() => expect(requestsOf('PUT')).toHaveLength(1));
		expect(requestsOf('PUT')[0][0]).toContain('/books/b4');
		expect(JSON.parse(requestsOf('PUT')[0][1].body)).toMatchObject({ finishedOn: '2026-12-01' });
	});

	it('supprime un livre après confirmation', async () => {
		stubBackend();
		render(Page);

		await user.click(await screen.findByRole('button', { name: 'Modifier À lire' }));
		await user.click(await screen.findByRole('button', { name: 'Supprimer' }));
		await user.click(await screen.findByRole('button', { name: 'Supprimer' }));

		await waitFor(() => expect(requestsOf('DELETE')).toHaveLength(1));
		expect(requestsOf('DELETE')[0][0]).toContain('/books/b4');
		await waitFor(() =>
			expect(screen.queryByRole('button', { name: 'Modifier À lire' })).not.toBeInTheDocument()
		);
	});
});
