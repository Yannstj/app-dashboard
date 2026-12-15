import { render, screen, waitFor, within } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { todayIso } from '#lib/shared/dates.ts';
import { user } from '#lib/shared/testing/bits-ui.ts';
import RoutineChecklist from '#lib/habit/RoutineChecklist.svelte';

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
	it('shows the category tasks, checked according to the day’s entries', async () => {
		stubBackend();
		render(RoutineChecklist, { title: 'Morning', category: 'morning' });

		expect(await screen.findByDisplayValue('Méditer')).toBeInTheDocument();
		expect(screen.getByRole('checkbox', { name: 'Méditer' })).toBeChecked();
		expect(fetchStub.mock.calls[0][0]).toContain('/habits?category=morning');
	});

	it('unchecks a task and sends it for today', async () => {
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

	it('reverts the check if the backend refuses', async () => {
		stubBackend({ [`PUT /habits/a/entries/${todayIso()}`]: () => respond(400) });
		render(RoutineChecklist, { title: 'Morning', category: 'morning' });

		await userEvent.click(await screen.findByRole('checkbox', { name: 'Méditer' }));

		expect(await screen.findByRole('alert')).toBeInTheDocument();
		expect(screen.getByRole('checkbox', { name: 'Méditer' })).toBeChecked();
	});

	it('appends a task in the same category', async () => {
		stubBackend({ 'POST /habits': () => respond(201, { id: 'b' }) });
		render(RoutineChecklist, { title: 'Morning', category: 'morning' });
		await screen.findByDisplayValue('Méditer');

		await userEvent.click(screen.getByRole('button', { name: /New Habit/ }));

		await waitFor(() =>
			expect(JSON.parse(requestsOf('POST')[0][1].body)).toEqual({
				name: 'New task',
				position: 2,
				category: 'morning'
			})
		);
	});

	it('renames on field change, and ignores an empty name', async () => {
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

	it('archives a task and removes it from the list', async () => {
		stubBackend();
		render(RoutineChecklist, { title: 'Morning', category: 'morning' });
		await screen.findByDisplayValue('Méditer');

		await userEvent.click(screen.getByRole('button', { name: 'Archive Méditer' }));

		await waitFor(() => expect(screen.queryByDisplayValue('Méditer')).not.toBeInTheDocument());
	});

	it('deletes a task only after confirmation', async () => {
		stubBackend();
		render(RoutineChecklist, { title: 'Morning', category: 'morning' });
		await screen.findByDisplayValue('Méditer');

		await user.click(screen.getByRole('button', { name: 'Delete Méditer' }));
		const dialog = await screen.findByRole('alertdialog');
		expect(requestsOf('DELETE')).toHaveLength(0);
		await user.click(within(dialog).getByRole('button', { name: 'Delete' }));

		await waitFor(() => expect(requestsOf('DELETE')[0][0]).toBe('http://api.test/habits/a'));
		await waitFor(() => expect(screen.queryByDisplayValue('Méditer')).not.toBeInTheDocument());
	});

	it('sends the deletion once, even on a double click', async () => {
		stubBackend();
		render(RoutineChecklist, { title: 'Morning', category: 'morning' });
		await screen.findByDisplayValue('Méditer');

		await user.click(screen.getByRole('button', { name: 'Delete Méditer' }));
		const dialog = await screen.findByRole('alertdialog');
		await user.dblClick(within(dialog).getByRole('button', { name: 'Delete' }));

		await waitFor(() => expect(screen.queryByDisplayValue('Méditer')).not.toBeInTheDocument());
		expect(requestsOf('DELETE')).toHaveLength(1);
	});

	it('cancels the deletion without calling the backend', async () => {
		stubBackend();
		render(RoutineChecklist, { title: 'Morning', category: 'morning' });
		await screen.findByDisplayValue('Méditer');

		await user.click(screen.getByRole('button', { name: 'Delete Méditer' }));
		await user.click(
			within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Cancel' })
		);

		expect(requestsOf('DELETE')).toHaveLength(0);
		expect(screen.getByDisplayValue('Méditer')).toBeInTheDocument();
	});
});
