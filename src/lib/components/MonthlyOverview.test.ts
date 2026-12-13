import { render, screen, waitFor, within } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import MonthlyOverview from './MonthlyOverview.svelte';

const fetchStub = vi.fn();
const respond = (status: number, body?: unknown) =>
	new Response(body === undefined ? null : JSON.stringify(body), { status });

const dentist = {
	id: 'e1',
	date: '2026-12-10',
	title: 'Dentiste',
	status: 'planned',
	comment: null
};

function stubBackend(overrides: Record<string, () => Response> = {}) {
	fetchStub.mockImplementation(async (url: string, init?: RequestInit) => {
		const route = `${init?.method ?? 'GET'} ${new URL(url).pathname}`;
		const handlers: Record<string, () => Response> = {
			'GET /calendar-events': () => respond(200, [dentist]),
			'POST /calendar-events': () => respond(201, { id: 'new' }),
			...overrides
		};
		return (handlers[route] ?? (() => respond(204)))();
	});
}

const requestsOf = (method: string) =>
	fetchStub.mock.calls.filter(([, init]) => init?.method === method);

// Le mois affiché dépend de la date du jour : on la fige sans toucher aux autres timers
beforeEach(() => {
	vi.useFakeTimers({ toFake: ['Date'] });
	vi.setSystemTime(new Date(2026, 11, 15));
	vi.stubGlobal('fetch', fetchStub);
});
afterEach(() => {
	vi.useRealTimers();
	fetchStub.mockReset();
	vi.unstubAllGlobals();
});

describe('MonthlyOverview', () => {
	it('charge le mois affiché et montre ses événements', async () => {
		stubBackend();
		render(MonthlyOverview);

		expect(await screen.findByRole('button', { name: 'Dentiste' })).toBeInTheDocument();
		expect(fetchStub.mock.calls[0][0]).toContain('/calendar-events?calendar=general&month=2026-12');
	});

	it('charge le calendrier demandé et affiche son titre', async () => {
		stubBackend();
		render(MonthlyOverview, { calendar: 'workouts', title: 'Workouts' });

		expect(await screen.findByRole('heading', { name: 'Workouts' })).toBeInTheDocument();
		expect(fetchStub.mock.calls[0][0]).toContain('calendar=workouts');
	});

	it('recharge au changement de mois', async () => {
		stubBackend();
		render(MonthlyOverview);
		await screen.findByRole('button', { name: 'Dentiste' });

		await userEvent.click(screen.getByRole('button', { name: 'Mois suivant' }));

		await waitFor(() =>
			expect(fetchStub.mock.calls.at(-1)![0]).toContain(
				'/calendar-events?calendar=general&month=2027-01'
			)
		);
	});

	it('crée un événement sur le jour cliqué', async () => {
		stubBackend();
		render(MonthlyOverview);
		await screen.findByRole('button', { name: 'Dentiste' });

		await userEvent.click(screen.getByText('20'));
		const dialog = await screen.findByRole('dialog');
		await userEvent.type(within(dialog).getByLabelText('Titre'), 'Yoga');
		await userEvent.selectOptions(within(dialog).getByLabelText('Statut'), 'done');
		await userEvent.click(within(dialog).getByRole('button', { name: 'Enregistrer' }));

		await waitFor(() =>
			expect(JSON.parse(requestsOf('POST')[0][1].body)).toEqual({
				calendar: 'general',
				date: '2026-12-20',
				title: 'Yoga',
				status: 'done',
				comment: null
			})
		);
		await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
	});

	it('refuse un titre vide', async () => {
		stubBackend();
		render(MonthlyOverview);
		await screen.findByRole('button', { name: 'Dentiste' });

		await userEvent.click(screen.getByText('20'));
		const dialog = await screen.findByRole('dialog');
		await userEvent.type(within(dialog).getByLabelText('Titre'), '   ');
		await userEvent.click(within(dialog).getByRole('button', { name: 'Enregistrer' }));

		expect(requestsOf('POST')).toHaveLength(0);
	});

	it('modifie un événement existant', async () => {
		stubBackend();
		render(MonthlyOverview);

		await userEvent.click(await screen.findByRole('button', { name: 'Dentiste' }));
		const dialog = await screen.findByRole('dialog');
		const title = within(dialog).getByLabelText('Titre');
		expect(title).toHaveValue('Dentiste');
		await userEvent.clear(title);
		await userEvent.type(title, 'Orthodontiste');
		await userEvent.click(within(dialog).getByRole('button', { name: 'Enregistrer' }));

		await waitFor(() => {
			const [url, init] = requestsOf('PUT')[0];
			expect(url).toBe('http://api.test/calendar-events/e1');
			expect(JSON.parse(init.body)).toEqual({
				title: 'Orthodontiste',
				status: 'planned',
				comment: null
			});
		});
	});

	it('supprime un événement', async () => {
		stubBackend();
		render(MonthlyOverview);

		await userEvent.click(await screen.findByRole('button', { name: 'Dentiste' }));
		await userEvent.click(await screen.findByRole('button', { name: 'Supprimer' }));

		await waitFor(() =>
			expect(requestsOf('DELETE')[0][0]).toBe('http://api.test/calendar-events/e1')
		);
	});

	it('affiche l’erreur du backend', async () => {
		stubBackend({ 'GET /calendar-events': () => respond(500, { detail: 'Base indisponible' }) });
		render(MonthlyOverview);

		expect(await screen.findByRole('alert')).toHaveTextContent('Base indisponible');
	});
});
