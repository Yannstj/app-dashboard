import { render, screen, waitFor, within } from '@testing-library/svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { currentMonth, toIsoDate } from '#lib/dates.ts';
import { menuItem, openHabitMenu, user } from '#lib/testing/open-menu.ts';
import Page from './+page.svelte';

const fetchStub = vi.fn();
const respond = (status: number, body?: unknown) =>
	new Response(body === undefined ? null : JSON.stringify(body), { status });

const habits = [
	{ id: 'a', name: 'Sport', position: 1, category: 'tracker' },
	{ id: 'b', name: 'Lecture', position: 2, category: 'tracker' }
];

// Simule le backend : chaque route renvoie une réponse prévue, les écritures renvoient 204
function stubBackend(overrides: Record<string, () => Response> = {}) {
	fetchStub.mockImplementation(async (url: string, init?: RequestInit) => {
		const route = `${init?.method ?? 'GET'} ${new URL(url).pathname}`;
		const handlers: Record<string, () => Response> = {
			'GET /habits': () => respond(200, habits),
			'GET /habits/entries': () => respond(200, []),
			'GET /priority-habits': () => respond(200, []),
			...overrides
		};
		return (handlers[route] ?? (() => respond(204)))();
	});
}

beforeEach(() => vi.stubGlobal('fetch', fetchStub));
afterEach(() => {
	fetchStub.mockReset();
	vi.unstubAllGlobals();
});

describe('page des habitudes', () => {
	it('affiche une colonne par habitude', async () => {
		stubBackend();
		render(Page);

		expect(await screen.findByText('Sport')).toBeInTheDocument();
		expect(screen.getByText('Lecture')).toBeInTheDocument();
	});

	it('affiche un message quand il n’y a aucune habitude', async () => {
		stubBackend({ 'GET /habits': () => respond(200, []) });
		render(Page);

		expect(await screen.findByText(/Aucune habitude/)).toBeInTheDocument();
	});

	it('affiche l’erreur du backend', async () => {
		stubBackend({ 'GET /habits': () => respond(500, { detail: 'Base indisponible' }) });
		render(Page);

		expect(await screen.findByRole('alert')).toHaveTextContent('Base indisponible');
	});

	it('coche un jour et envoie la requête', async () => {
		stubBackend();
		render(Page);
		const date = toIsoDate(currentMonth(), 1);

		await user.click(await screen.findByRole('checkbox', { name: `Sport, ${date}` }));

		await waitFor(() =>
			expect(fetchStub).toHaveBeenCalledWith(
				`http://api.test/habits/a/entries/${date}`,
				expect.objectContaining({ method: 'PUT' })
			)
		);
		expect(screen.getByRole('checkbox', { name: `Sport, ${date}` })).toBeChecked();
	});

	it('annule la coche si le backend refuse', async () => {
		const date = toIsoDate(currentMonth(), 1);
		stubBackend({ [`PUT /habits/a/entries/${date}`]: () => respond(400) });
		render(Page);

		await user.click(await screen.findByRole('checkbox', { name: `Sport, ${date}` }));

		expect(await screen.findByRole('alert')).toBeInTheDocument();
		expect(screen.getByRole('checkbox', { name: `Sport, ${date}` })).not.toBeChecked();
	});

	it('ajoute une habitude avec la position suivante', async () => {
		stubBackend({ 'POST /habits': () => respond(201, { id: 'c' }) });
		render(Page);

		await user.type(await screen.findByLabelText('Nom de la nouvelle habitude'), 'Yoga');
		await user.click(screen.getByRole('button', { name: /Ajouter/ }));

		await waitFor(() => {
			const post = fetchStub.mock.calls.find(([, init]) => init?.method === 'POST');
			expect(JSON.parse(post![1].body)).toEqual({ name: 'Yoga', position: 3, category: 'tracker' });
		});
	});

	it('change de mois', async () => {
		stubBackend();
		render(Page);
		await screen.findByText('Sport');

		await user.click(screen.getByRole('button', { name: 'Mois suivant' }));

		await waitFor(() => {
			const monthRequests = fetchStub.mock.calls.filter(([url]) => url.includes('entries?month='));
			expect(monthRequests).toHaveLength(2);
		});
	});

	it('archive une habitude et retire sa colonne', async () => {
		stubBackend();
		render(Page);
		await screen.findByText('Sport');

		await openHabitMenu('Sport');
		await user.click(await menuItem('Archiver'));

		await waitFor(() => expect(screen.queryByText('Sport')).not.toBeInTheDocument());
		expect(screen.getByText('Lecture')).toBeInTheDocument();
	});

	it('renomme une habitude', async () => {
		stubBackend();
		render(Page);
		await screen.findByText('Sport');

		await openHabitMenu('Sport');
		await user.click(await menuItem('Renommer'));
		const input = await screen.findByLabelText("Nouveau nom de l'habitude");
		await user.clear(input);
		await user.type(input, 'Course{Enter}');

		expect(await screen.findByText('Course')).toBeInTheDocument();
	});

	it('supprime une habitude après confirmation et retire sa colonne', async () => {
		stubBackend();
		render(Page);
		await screen.findByText('Sport');

		await openHabitMenu('Sport');
		await user.click(await menuItem('Supprimer'));
		await user.click(
			within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Supprimer' })
		);

		await waitFor(() => expect(screen.queryByText('Sport')).not.toBeInTheDocument());
		expect(fetchStub).toHaveBeenCalledWith(
			'http://api.test/habits/a',
			expect.objectContaining({ method: 'DELETE' })
		);
	});
});
