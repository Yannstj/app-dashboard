import { render, screen, waitFor, within } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { todayIso } from '#lib/dates.ts';
import { user } from '#lib/testing/open-menu.ts';
import RoutineChecklist from './RoutineChecklist.svelte';

const fetchStub = vi.fn();
const respond = (status: number, body?: unknown) =>
	new Response(body === undefined ? null : JSON.stringify(body), { status });

const meditate = { id: 'a', name: 'Méditer', position: 1, category: 'morning' };

function stubBackend(overrides: Record<string, () => Response> = {}) {
	fetchStub.mockImplementation(async (url: string, init?: RequestInit) => {
		const route = `${init?.method ?? 'GET'} ${new URL(url).pathname}`;
		const handlers: Record<string, () => Response> = {
			'GET /habits': () => respond(200, [meditate]),
			'GET /habits/entries': () => respond(200, [{ habitId: 'a', date: todayIso(), done: true }]),
			...overrides
		};
		return (handlers[route] ?? (() => respond(204)))();
	});
}

const requestsOf = (method: string) =>
	fetchStub.mock.calls.filter(([, init]) => init?.method === method);

beforeEach(() => vi.stubGlobal('fetch', fetchStub));
afterEach(() => {
	fetchStub.mockReset();
	vi.unstubAllGlobals();
});

describe('RoutineChecklist', () => {
	it('affiche les tâches de la catégorie, cochées selon les entrées du jour', async () => {
		stubBackend();
		render(RoutineChecklist, { title: 'Morning', category: 'morning' });

		expect(await screen.findByDisplayValue('Méditer')).toBeInTheDocument();
		expect(screen.getByRole('checkbox', { name: 'Méditer' })).toBeChecked();
		expect(fetchStub.mock.calls[0][0]).toContain('/habits?category=morning');
	});

	it('décoche une tâche et l’envoie pour aujourd’hui', async () => {
		stubBackend();
		render(RoutineChecklist, { title: 'Morning', category: 'morning' });

		await userEvent.click(await screen.findByRole('checkbox', { name: 'Méditer' }));

		await waitFor(() =>
			expect(fetchStub).toHaveBeenCalledWith(
				`http://api.test/habits/a/entries/${todayIso()}`,
				expect.objectContaining({ method: 'PUT', body: JSON.stringify({ done: false }) })
			)
		);
	});

	it('annule la coche si le backend refuse', async () => {
		stubBackend({ [`PUT /habits/a/entries/${todayIso()}`]: () => respond(400) });
		render(RoutineChecklist, { title: 'Morning', category: 'morning' });

		await userEvent.click(await screen.findByRole('checkbox', { name: 'Méditer' }));

		expect(await screen.findByRole('alert')).toBeInTheDocument();
		expect(screen.getByRole('checkbox', { name: 'Méditer' })).toBeChecked();
	});

	it('ajoute une tâche à la suite dans la même catégorie', async () => {
		stubBackend({ 'POST /habits': () => respond(201, { id: 'b' }) });
		render(RoutineChecklist, { title: 'Morning', category: 'morning' });
		await screen.findByDisplayValue('Méditer');

		await userEvent.click(screen.getByRole('button', { name: /New Habit/ }));

		await waitFor(() =>
			expect(JSON.parse(requestsOf('POST')[0][1].body)).toEqual({
				name: 'Nouvelle tâche',
				position: 2,
				category: 'morning'
			})
		);
	});

	it('renomme au changement du champ, et ignore un nom vide', async () => {
		stubBackend();
		render(RoutineChecklist, { title: 'Morning', category: 'morning' });
		const input = await screen.findByDisplayValue('Méditer');

		await userEvent.clear(input);
		await userEvent.tab();
		expect(requestsOf('PUT')).toHaveLength(0);
		expect(input).toHaveValue('Méditer');

		await userEvent.clear(input);
		await userEvent.type(input, 'Respirer');
		await userEvent.tab();

		await waitFor(() =>
			expect(JSON.parse(requestsOf('PUT')[0][1].body)).toEqual({ name: 'Respirer' })
		);
	});

	it('archive une tâche et la retire de la liste', async () => {
		stubBackend();
		render(RoutineChecklist, { title: 'Morning', category: 'morning' });
		await screen.findByDisplayValue('Méditer');

		await userEvent.click(screen.getByRole('button', { name: 'Archiver Méditer' }));

		await waitFor(() => expect(screen.queryByDisplayValue('Méditer')).not.toBeInTheDocument());
	});

	it('supprime une tâche seulement après confirmation', async () => {
		stubBackend();
		render(RoutineChecklist, { title: 'Morning', category: 'morning' });
		await screen.findByDisplayValue('Méditer');

		await user.click(screen.getByRole('button', { name: 'Supprimer Méditer' }));
		const dialog = await screen.findByRole('alertdialog');
		expect(requestsOf('DELETE')).toHaveLength(0);
		await user.click(within(dialog).getByRole('button', { name: 'Supprimer' }));

		await waitFor(() => expect(requestsOf('DELETE')[0][0]).toBe('http://api.test/habits/a'));
		await waitFor(() => expect(screen.queryByDisplayValue('Méditer')).not.toBeInTheDocument());
	});

	it('annule la suppression sans appeler le backend', async () => {
		stubBackend();
		render(RoutineChecklist, { title: 'Morning', category: 'morning' });
		await screen.findByDisplayValue('Méditer');

		await user.click(screen.getByRole('button', { name: 'Supprimer Méditer' }));
		await user.click(
			within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Annuler' })
		);

		expect(requestsOf('DELETE')).toHaveLength(0);
		expect(screen.getByDisplayValue('Méditer')).toBeInTheDocument();
	});
});
