import { render, screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import MasterTodoList from '#lib/planner/MasterTodoList.svelte';

const fetchStub = vi.fn();
const respond = (status: number, body?: unknown) =>
	new Response(body === undefined ? null : JSON.stringify(body), { status });

function stubBackend(overrides: Record<string, () => Response> = {}) {
	fetchStub.mockImplementation(async (url: string, init?: RequestInit) => {
		const route = `${init?.method ?? 'GET'} ${new URL(url).pathname}`;
		const handlers: Record<string, () => Response> = {
			'GET /master-todos': () =>
				respond(200, [{ id: 'a', label: 'Appeler la banque', done: false }]),
			'POST /master-todos': () => respond(201, { id: 'new' }),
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

describe('MasterTodoList', () => {
	it('shows the backend tasks', async () => {
		stubBackend();
		render(MasterTodoList);

		expect(await screen.findByDisplayValue('Appeler la banque')).toBeInTheDocument();
	});

	it('adds an empty task at the end of the list', async () => {
		stubBackend();
		render(MasterTodoList);
		await screen.findByDisplayValue('Appeler la banque');

		await userEvent.click(screen.getByRole('button', { name: /Add Task/ }));

		await waitFor(() => expect(screen.getAllByLabelText('Task label')).toHaveLength(2));
		expect(JSON.parse(requestsOf('POST')[0][1].body)).toEqual({ label: '' });
	});

	it('checks a task and sends its label with the new state', async () => {
		stubBackend();
		render(MasterTodoList);

		await userEvent.click(await screen.findByRole('checkbox', { name: 'Appeler la banque' }));

		await waitFor(() =>
			expect(JSON.parse(requestsOf('PUT')[0][1].body)).toEqual({
				label: 'Appeler la banque',
				done: true
			})
		);
	});

	it('reverts the check and shows the error when the backend refuses', async () => {
		stubBackend({ 'PUT /master-todos/a': () => respond(500, { detail: 'Panne' }) });
		render(MasterTodoList);

		const checkbox = await screen.findByRole('checkbox', { name: 'Appeler la banque' });
		await userEvent.click(checkbox);

		expect(await screen.findByRole('alert')).toHaveTextContent('Panne');
		expect(checkbox).not.toBeChecked();
	});

	it('deletes a task', async () => {
		stubBackend();
		render(MasterTodoList);
		await screen.findByDisplayValue('Appeler la banque');

		await userEvent.click(screen.getByRole('button', { name: 'Delete Appeler la banque' }));

		await waitFor(() =>
			expect(screen.queryByDisplayValue('Appeler la banque')).not.toBeInTheDocument()
		);
		expect(requestsOf('DELETE')[0][0]).toBe('http://api.test/master-todos/a');
	});
});
