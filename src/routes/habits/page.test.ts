import { render, screen, waitFor, within } from '@testing-library/svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { currentMonth, toIsoDate } from '#lib/shared/dates.ts';
import { menuItem, openHabitMenu, user } from '#lib/shared/testing/bits-ui.ts';
import Page from './+page.svelte';

const fetchStub = vi.fn();
const respond = (status: number, body?: unknown) =>
	new Response(body === undefined ? null : JSON.stringify(body), { status });

const habits = [
	{ id: 'a', name: 'Sport', position: 1, category: 'tracker' },
	{ id: 'b', name: 'Lecture', position: 2, category: 'tracker' }
];

// Simulates the backend: each route returns a canned response, writes return 204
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

describe('habits page', () => {
	it('shows one column per habit', async () => {
		stubBackend();
		render(Page);

		expect(await screen.findByText('Sport')).toBeInTheDocument();
		expect(screen.getByText('Lecture')).toBeInTheDocument();
	});

	it('shows a message when there are no habits', async () => {
		stubBackend({ 'GET /habits': () => respond(200, []) });
		render(Page);

		expect(await screen.findByText(/No habits yet/)).toBeInTheDocument();
	});

	it('shows the backend error', async () => {
		stubBackend({ 'GET /habits': () => respond(500, { detail: 'Base indisponible' }) });
		render(Page);

		expect(await screen.findByRole('alert')).toHaveTextContent('Base indisponible');
	});

	it('checks a day and sends the request', async () => {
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

	it('reverts the check if the backend refuses', async () => {
		const date = toIsoDate(currentMonth(), 1);
		stubBackend({ [`PUT /habits/a/entries/${date}`]: () => respond(400) });
		render(Page);

		await user.click(await screen.findByRole('checkbox', { name: `Sport, ${date}` }));

		expect(await screen.findByRole('alert')).toBeInTheDocument();
		expect(screen.getByRole('checkbox', { name: `Sport, ${date}` })).not.toBeChecked();
	});

	it('adds a habit with the next position', async () => {
		stubBackend({ 'POST /habits': () => respond(201, { id: 'c' }) });
		render(Page);

		await user.type(await screen.findByLabelText('New habit name'), 'Yoga');
		await user.click(screen.getByRole('button', { name: /Add/ }));

		await waitFor(() => {
			const post = fetchStub.mock.calls.find(([, init]) => init?.method === 'POST');
			expect(JSON.parse(post![1].body)).toEqual({ name: 'Yoga', position: 3, category: 'tracker' });
		});
	});

	it('changes month', async () => {
		stubBackend();
		render(Page);
		await screen.findByText('Sport');

		await user.click(screen.getByRole('button', { name: 'Next month' }));

		await waitFor(() => {
			const monthRequests = fetchStub.mock.calls.filter(([url]) => url.includes('entries?month='));
			expect(monthRequests).toHaveLength(2);
		});
	});

	it('archives a habit and removes its column', async () => {
		stubBackend();
		render(Page);
		await screen.findByText('Sport');

		await openHabitMenu('Sport');
		await user.click(await menuItem('Archive'));

		await waitFor(() => expect(screen.queryByText('Sport')).not.toBeInTheDocument());
		expect(screen.getByText('Lecture')).toBeInTheDocument();
	});

	it('renames a habit', async () => {
		stubBackend();
		render(Page);
		await screen.findByText('Sport');

		await openHabitMenu('Sport');
		await user.click(await menuItem('Rename'));
		const input = await screen.findByLabelText('Habit name');
		await user.clear(input);
		await user.type(input, 'Course{Enter}');

		expect(await screen.findByText('Course')).toBeInTheDocument();
	});

	it('deletes a habit after confirmation and removes its column', async () => {
		stubBackend();
		render(Page);
		await screen.findByText('Sport');

		await openHabitMenu('Sport');
		await user.click(await menuItem('Delete'));
		await user.click(
			within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Delete' })
		);

		await waitFor(() => expect(screen.queryByText('Sport')).not.toBeInTheDocument());
		expect(fetchStub).toHaveBeenCalledWith(
			'http://api.test/habits/a',
			expect.objectContaining({ method: 'DELETE' })
		);
	});
});
