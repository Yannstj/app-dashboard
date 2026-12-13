import { render, screen, waitFor, within } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import MealIdeas from '#lib/food/MealIdeas.svelte';

const fetchStub = vi.fn();
const respond = (status: number, body?: unknown) =>
	new Response(body === undefined ? null : JSON.stringify(body), { status });

const mealIdeas = [
	{ id: 'm1', mealType: 'breakfast', name: 'Smoothie' },
	{ id: 'm2', mealType: 'dinner', name: 'Gratin' }
];

function stubBackend() {
	fetchStub.mockImplementation(async (url: string, init?: RequestInit) => {
		const route = `${init?.method ?? 'GET'} ${new URL(url).pathname}`;
		if (route === 'GET /meal-ideas') return respond(200, mealIdeas);
		return route === 'POST /meal-ideas' ? respond(201, { id: 'm3' }) : respond(204);
	});
}

const requestsOf = (method: string) =>
	fetchStub.mock.calls.filter(([, init]) => init?.method === method);

const columnOf = (title: string) => screen.getByRole('heading', { name: title }).parentElement!;

beforeEach(() => vi.stubGlobal('fetch', fetchStub));
afterEach(() => {
	fetchStub.mockReset();
	vi.unstubAllGlobals();
});

describe('MealIdeas', () => {
	it('puts meals in the column of their type', async () => {
		stubBackend();
		render(MealIdeas);

		await screen.findByDisplayValue('Smoothie');
		expect(within(columnOf('Breakfasts:')).getByDisplayValue('Smoothie')).toBeInTheDocument();
		expect(within(columnOf('Dinners:')).getByDisplayValue('Gratin')).toBeInTheDocument();
		expect(within(columnOf('Lunches:')).queryByRole('textbox')).not.toBeInTheDocument();
	});

	it('adds an empty meal to the chosen column', async () => {
		stubBackend();
		const user = userEvent.setup();
		render(MealIdeas);

		await user.click(await screen.findByRole('button', { name: 'New Lunch' }));

		await waitFor(() => expect(within(columnOf('Lunches:')).getByRole('textbox')).toHaveValue(''));
		expect(JSON.parse(requestsOf('POST')[0][1].body)).toEqual({ mealType: 'lunch', name: '' });
	});

	it('renames a meal when leaving the field', async () => {
		stubBackend();
		const user = userEvent.setup();
		render(MealIdeas);

		const input = await screen.findByDisplayValue('Gratin');
		await user.type(input, ' de pâtes');
		await user.tab();

		await waitFor(() => expect(requestsOf('PUT')).toHaveLength(1));
		expect(requestsOf('PUT')[0][0]).toContain('/meal-ideas/m2');
		expect(JSON.parse(requestsOf('PUT')[0][1].body)).toEqual({ name: 'Gratin de pâtes' });
	});

	it('deletes a meal', async () => {
		stubBackend();
		const user = userEvent.setup();
		render(MealIdeas);

		await user.click(await screen.findByRole('button', { name: 'Delete Smoothie' }));

		await waitFor(() => expect(screen.queryByDisplayValue('Smoothie')).not.toBeInTheDocument());
		expect(requestsOf('DELETE')[0][0]).toContain('/meal-ideas/m1');
	});
});
