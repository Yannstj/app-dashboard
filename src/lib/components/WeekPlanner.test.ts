import { render, screen, waitFor, within } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import WeekPlanner from './WeekPlanner.svelte';

const fetchStub = vi.fn();
const respond = (status: number, body?: unknown) =>
	new Response(body === undefined ? null : JSON.stringify(body), { status });

const weekOf = (label: string) => ({
	tasks: [{ id: 't1', day: 'tuesday', label, done: false }],
	highlights: [{ id: 'h1', day: 'monday', emoji: '🏋️', text: 'Aller à la salle' }]
});

function stubBackend(overrides: Record<string, () => Response> = {}) {
	fetchStub.mockImplementation(async (url: string, init?: RequestInit) => {
		const { pathname } = new URL(url);
		const route = `${init?.method ?? 'GET'} ${pathname}`;
		const handlers: Record<string, () => Response> = {
			'GET /planner/weeks/2026-12-07': () => respond(200, weekOf('Lire 20 min')),
			'GET /planner/weeks/2026-12-14': () => respond(200, weekOf('Cours 14h')),
			'POST /planner/tasks': () => respond(201, { id: 'new-task' }),
			'POST /planner/highlights': () => respond(201, { id: 'new-highlight' }),
			...overrides
		};
		return (handlers[route] ?? (() => respond(204)))();
	});
}

const requestsOf = (method: string) =>
	fetchStub.mock.calls.filter(([, init]) => init?.method === method);

const sectionOf = (title: string) =>
	screen.getByRole('heading', { name: title }).closest('section') as HTMLElement;

beforeEach(() => vi.stubGlobal('fetch', fetchStub));
afterEach(() => {
	fetchStub.mockReset();
	vi.unstubAllGlobals();
});

describe('WeekPlanner', () => {
	it('range les tâches et les temps forts dans leur jour', async () => {
		stubBackend();
		render(WeekPlanner, { weekStart: '2026-12-07' });

		expect(await screen.findByDisplayValue('Lire 20 min')).toBeInTheDocument();
		expect(within(sectionOf('Tuesday')).getByDisplayValue('Lire 20 min')).toBeInTheDocument();
		expect(within(sectionOf('Monday')).getByDisplayValue('Aller à la salle')).toBeInTheDocument();
		expect(within(sectionOf('Monday')).queryByDisplayValue('Lire 20 min')).not.toBeInTheDocument();
	});

	it('recharge la semaine demandée quand elle change', async () => {
		stubBackend();
		const { rerender } = render(WeekPlanner, { weekStart: '2026-12-07' });
		await screen.findByDisplayValue('Lire 20 min');

		await rerender({ weekStart: '2026-12-14' });

		expect(await screen.findByDisplayValue('Cours 14h')).toBeInTheDocument();
		expect(screen.queryByDisplayValue('Lire 20 min')).not.toBeInTheDocument();
	});

	it('ajoute une tâche au jour choisi pour la semaine affichée', async () => {
		stubBackend();
		render(WeekPlanner, { weekStart: '2026-12-07' });
		await screen.findByDisplayValue('Lire 20 min');

		await userEvent.click(
			within(sectionOf('Weekend To Do')).getByRole('button', { name: /Add Task/ })
		);

		await waitFor(() =>
			expect(
				within(sectionOf('Weekend To Do')).getAllByLabelText('Libellé de la tâche')
			).toHaveLength(1)
		);
		expect(JSON.parse(requestsOf('POST')[0][1].body)).toEqual({
			weekStart: '2026-12-07',
			day: 'weekend',
			label: ''
		});
	});

	it('ajoute un temps fort avec l’emoji par défaut', async () => {
		stubBackend();
		render(WeekPlanner, { weekStart: '2026-12-07' });
		await screen.findByDisplayValue('Lire 20 min');

		await userEvent.click(
			within(sectionOf('Friday')).getByRole('button', { name: /Add Highlight/ })
		);

		await waitFor(() =>
			expect(within(sectionOf('Friday')).getByLabelText('Texte du temps fort')).toBeInTheDocument()
		);
		expect(JSON.parse(requestsOf('POST')[0][1].body)).toMatchObject({ day: 'friday', emoji: '✨' });
	});

	it('enregistre le texte modifié d’un temps fort', async () => {
		stubBackend();
		render(WeekPlanner, { weekStart: '2026-12-07' });
		const input = await screen.findByDisplayValue('Aller à la salle');

		await userEvent.clear(input);
		await userEvent.type(input, 'Yoga');
		await userEvent.tab();

		await waitFor(() =>
			expect(JSON.parse(requestsOf('PUT')[0][1].body)).toEqual({ emoji: '🏋️', text: 'Yoga' })
		);
	});

	it('affiche l’erreur du backend quand la semaine ne charge pas', async () => {
		stubBackend({ 'GET /planner/weeks/2026-12-07': () => respond(500, { detail: 'Panne' }) });
		render(WeekPlanner, { weekStart: '2026-12-07' });

		expect(await screen.findByRole('alert')).toHaveTextContent('Panne');
	});
});
