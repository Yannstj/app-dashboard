import { render, screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import PriorityHabits from '#lib/habit/PriorityHabits.svelte';

const fetchStub = vi.fn();
const respond = (status: number, body?: unknown) =>
	new Response(body === undefined ? null : JSON.stringify(body), { status });

function stubBackend(overrides: Record<string, () => Response> = {}) {
	fetchStub.mockImplementation(async (url: string, init?: RequestInit) => {
		const route = `${init?.method ?? 'GET'} ${new URL(url).pathname}`;
		const handlers: Record<string, () => Response> = {
			'GET /priority-habits': () => respond(200, [{ id: 'a', emoji: '📖', text: 'Lire 20 min' }]),
			'POST /priority-habits': () => respond(201, { id: 'new' }),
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

describe('PriorityHabits', () => {
	it('shows the backend priority habits', async () => {
		stubBackend();
		render(PriorityHabits);

		expect(await screen.findByDisplayValue('Lire 20 min')).toBeInTheDocument();
	});

	it('adds an empty habit with the default emoji', async () => {
		stubBackend();
		render(PriorityHabits);
		await screen.findByDisplayValue('Lire 20 min');

		await userEvent.click(screen.getByRole('button', { name: /New Habit/ }));

		await waitFor(() => expect(screen.getAllByLabelText('Highlight text')).toHaveLength(2));
		expect(JSON.parse(requestsOf('POST')[0][1].body)).toEqual({ emoji: '✨', text: '' });
	});

	it('saves the edited text', async () => {
		stubBackend();
		render(PriorityHabits);
		const input = await screen.findByDisplayValue('Lire 20 min');

		await userEvent.clear(input);
		await userEvent.type(input, 'Lire 30 min');
		await userEvent.tab();

		await waitFor(() =>
			expect(JSON.parse(requestsOf('PUT')[0][1].body)).toEqual({ emoji: '📖', text: 'Lire 30 min' })
		);
	});

	it('deletes a priority habit', async () => {
		stubBackend();
		render(PriorityHabits);
		await screen.findByDisplayValue('Lire 20 min');

		await userEvent.click(screen.getByRole('button', { name: 'Delete highlight' }));

		await waitFor(() => expect(screen.queryByDisplayValue('Lire 20 min')).not.toBeInTheDocument());
		expect(requestsOf('DELETE')[0][0]).toBe('http://api.test/priority-habits/a');
	});
});
