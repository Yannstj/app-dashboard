import { render, screen, waitFor, within } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import MonthlyOverview from '#lib/planner/MonthlyOverview.svelte';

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

// The displayed month depends on today's date: freeze it without touching the other timers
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
	it('loads the displayed month and shows its events', async () => {
		stubBackend();
		render(MonthlyOverview);

		expect(await screen.findByRole('button', { name: 'Dentiste' })).toBeInTheDocument();
		expect(fetchStub.mock.calls[0][0]).toContain('/calendar-events?calendar=general&month=2026-12');
	});

	it('loads the requested calendar and shows its title', async () => {
		stubBackend();
		render(MonthlyOverview, { calendar: 'workouts', title: 'Workouts' });

		expect(await screen.findByRole('heading', { name: 'Workouts' })).toBeInTheDocument();
		expect(fetchStub.mock.calls[0][0]).toContain('calendar=workouts');
	});

	it('reloads when the month changes', async () => {
		stubBackend();
		render(MonthlyOverview);
		await screen.findByRole('button', { name: 'Dentiste' });

		await userEvent.click(screen.getByRole('button', { name: 'Next month' }));

		await waitFor(() =>
			expect(fetchStub.mock.calls.at(-1)![0]).toContain(
				'/calendar-events?calendar=general&month=2027-01'
			)
		);
	});

	it('creates an event on the clicked day', async () => {
		stubBackend();
		render(MonthlyOverview);
		await screen.findByRole('button', { name: 'Dentiste' });

		await userEvent.click(screen.getByText('20'));
		const dialog = await screen.findByRole('dialog');
		await userEvent.type(within(dialog).getByLabelText('Title'), 'Yoga');
		await userEvent.selectOptions(within(dialog).getByLabelText('Status'), 'done');
		await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }));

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

	it('rejects an empty title', async () => {
		stubBackend();
		render(MonthlyOverview);
		await screen.findByRole('button', { name: 'Dentiste' });

		await userEvent.click(screen.getByText('20'));
		const dialog = await screen.findByRole('dialog');
		await userEvent.type(within(dialog).getByLabelText('Title'), '   ');
		await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }));

		expect(requestsOf('POST')).toHaveLength(0);
	});

	it('edits an existing event', async () => {
		stubBackend();
		render(MonthlyOverview);

		await userEvent.click(await screen.findByRole('button', { name: 'Dentiste' }));
		const dialog = await screen.findByRole('dialog');
		const title = within(dialog).getByLabelText('Title');
		expect(title).toHaveValue('Dentiste');
		await userEvent.clear(title);
		await userEvent.type(title, 'Orthodontiste');
		await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }));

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

	it('deletes an event', async () => {
		stubBackend();
		render(MonthlyOverview);

		await userEvent.click(await screen.findByRole('button', { name: 'Dentiste' }));
		await userEvent.click(await screen.findByRole('button', { name: 'Delete' }));

		await waitFor(() =>
			expect(requestsOf('DELETE')[0][0]).toBe('http://api.test/calendar-events/e1')
		);
	});

	it('shows the backend error', async () => {
		stubBackend({ 'GET /calendar-events': () => respond(500, { detail: 'Base indisponible' }) });
		render(MonthlyOverview);

		expect(await screen.findByRole('alert')).toHaveTextContent('Base indisponible');
	});
});
