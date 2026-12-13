import { render, screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import PackingList from '#lib/travel/PackingList.svelte';

const fetchStub = vi.fn();
const respond = (status: number, body?: unknown) =>
	new Response(body === undefined ? null : JSON.stringify(body), { status });

const items = [{ id: 'p1', label: 'Passeport', notes: '', done: false }];

const requestsOf = (method: string) =>
	fetchStub.mock.calls.filter(([, init]) => init?.method === method);

beforeEach(() => vi.stubGlobal('fetch', fetchStub));
afterEach(() => {
	fetchStub.mockReset();
	vi.unstubAllGlobals();
});

describe('PackingList', () => {
	it('saves the notes of a row on blur', async () => {
		fetchStub.mockImplementation(async (_url: string, init?: RequestInit) =>
			init?.method ? respond(204) : respond(200, items)
		);
		const user = userEvent.setup();
		render(PackingList);

		await user.type(await screen.findByLabelText('Notes'), 'Valide jusqu’en 2030');
		await user.tab();

		await waitFor(() => expect(requestsOf('PUT')).toHaveLength(1));
		expect(requestsOf('PUT')[0][0]).toContain('/packing-items/p1');
		expect(JSON.parse(requestsOf('PUT')[0][1].body)).toEqual({
			label: 'Passeport',
			notes: 'Valide jusqu’en 2030',
			done: false
		});
	});

	it('reverts the change if saving fails', async () => {
		fetchStub.mockImplementation(async (_url: string, init?: RequestInit) =>
			init?.method ? respond(500) : respond(200, items)
		);
		const user = userEvent.setup();
		render(PackingList);

		await user.click(await screen.findByRole('checkbox', { name: 'Passeport' }));

		expect(await screen.findByRole('alert')).toHaveTextContent('Error 500');
		expect(screen.getByRole('checkbox', { name: 'Passeport' })).not.toBeChecked();
	});
});
