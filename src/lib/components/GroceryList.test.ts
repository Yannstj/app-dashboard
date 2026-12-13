import { render, screen, waitFor, within } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import GroceryList from './GroceryList.svelte';

const fetchStub = vi.fn();
const respond = (status: number, body?: unknown) =>
	new Response(body === undefined ? null : JSON.stringify(body), { status });

const items = [
	{ id: 'i1', category: 'produce', label: 'Tomates', done: false },
	{ id: 'i2', category: 'drinks', label: 'Café', done: false }
];

function stubBackend() {
	fetchStub.mockImplementation(async (url: string, init?: RequestInit) => {
		const route = `${init?.method ?? 'GET'} ${new URL(url).pathname}`;
		if (route === 'GET /grocery-items') return respond(200, items);
		return route === 'POST /grocery-items' ? respond(201, { id: 'i3' }) : respond(204);
	});
}

const requestsOf = (method: string) =>
	fetchStub.mock.calls.filter(([, init]) => init?.method === method);

const cardOf = (title: string) =>
	screen.getByRole('heading', { name: new RegExp(title) }).parentElement!;

beforeEach(() => vi.stubGlobal('fetch', fetchStub));
afterEach(() => {
	fetchStub.mockReset();
	vi.unstubAllGlobals();
});

describe('GroceryList', () => {
	it('affiche les neuf rayons avec leurs articles', async () => {
		stubBackend();
		render(GroceryList);

		await screen.findByDisplayValue('Tomates');
		expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(9);
		expect(within(cardOf('Produce')).getByDisplayValue('Tomates')).toBeInTheDocument();
		expect(within(cardOf('Drinks')).getByDisplayValue('Café')).toBeInTheDocument();
		expect(within(cardOf('Misc.')).queryByRole('textbox')).not.toBeInTheDocument();
	});

	it('ajoute un article vide dans le rayon choisi', async () => {
		stubBackend();
		const user = userEvent.setup();
		render(GroceryList);

		await screen.findByDisplayValue('Tomates');
		await user.click(within(cardOf('Frozen Foods')).getByRole('button', { name: 'New Item' }));

		await waitFor(() =>
			expect(within(cardOf('Frozen Foods')).getByRole('textbox')).toHaveValue('')
		);
		expect(JSON.parse(requestsOf('POST')[0][1].body)).toEqual({
			category: 'frozen_foods',
			label: ''
		});
	});

	it('coche un article', async () => {
		stubBackend();
		const user = userEvent.setup();
		render(GroceryList);

		await user.click(await screen.findByRole('checkbox', { name: 'Tomates' }));

		await waitFor(() => expect(requestsOf('PUT')).toHaveLength(1));
		expect(requestsOf('PUT')[0][0]).toContain('/grocery-items/i1');
		expect(JSON.parse(requestsOf('PUT')[0][1].body)).toEqual({ label: 'Tomates', done: true });
	});
});
