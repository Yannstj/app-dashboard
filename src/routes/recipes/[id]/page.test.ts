import { render, screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { user } from '#lib/shared/testing/bits-ui.ts';
import Page from './+page.svelte';

const navigation = vi.hoisted(() => ({ goto: vi.fn() }));
vi.mock('$app/navigation', () => navigation);
vi.mock('$app/state', () => ({ page: { params: { id: 'r1' } } }));

const fetchStub = vi.fn();
const respond = (status: number, body?: unknown) =>
	new Response(body === undefined ? null : JSON.stringify(body), { status });

const recipe = {
	id: 'r1',
	title: 'Gnocchis',
	mealType: 'dinner',
	imageUrl: '',
	ingredients: 'Gnocchis\nPesto',
	instructions: 'Cuire'
};

function stubBackend() {
	fetchStub.mockImplementation(async (url: string, init?: RequestInit) =>
		(init?.method ?? 'GET') === 'GET' && new URL(url).pathname === '/recipes/r1'
			? respond(200, recipe)
			: respond(204)
	);
}

const requestsOf = (method: string) =>
	fetchStub.mock.calls.filter(([, init]) => init?.method === method);

beforeEach(() => {
	vi.stubGlobal('fetch', fetchStub);
	vi.useFakeTimers({ shouldAdvanceTime: true });
});
afterEach(() => {
	vi.useRealTimers();
	fetchStub.mockReset();
	navigation.goto.mockReset();
	vi.unstubAllGlobals();
});

describe('recipe page', () => {
	it('shows the title, type, ingredients and instructions', async () => {
		stubBackend();
		render(Page);

		expect(await screen.findByLabelText('Recipe title')).toHaveValue('Gnocchis');
		expect(screen.getByLabelText('Type')).toHaveValue('dinner');
		expect(screen.getByLabelText('Ingredients')).toHaveValue('Gnocchis\nPesto');
		expect(screen.getByLabelText('Instructions')).toHaveValue('Cuire');
	});

	it('saves the full recipe automatically 1 s after the last keystroke', async () => {
		stubBackend();
		const typist = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
		render(Page);

		await typist.type(await screen.findByLabelText('Instructions'), ' puis servir');
		expect(requestsOf('PUT')).toHaveLength(0);

		await vi.advanceTimersByTimeAsync(1000);

		await waitFor(() =>
			expect(JSON.parse(requestsOf('PUT')[0][1].body)).toEqual({
				title: 'Gnocchis',
				mealType: 'dinner',
				imageUrl: '',
				ingredients: 'Gnocchis\nPesto',
				instructions: 'Cuire puis servir'
			})
		);
		expect(requestsOf('PUT')[0][0]).toContain('/recipes/r1');
		expect(await screen.findByText('Saved')).toBeInTheDocument();
	});

	it('saves nothing when the recipe has not changed', async () => {
		stubBackend();
		const typist = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
		render(Page);

		await typist.click(await screen.findByLabelText('Instructions'));
		await typist.tab();
		await vi.advanceTimersByTimeAsync(2000);

		expect(requestsOf('PUT')).toHaveLength(0);
	});

	it('deletes the recipe after confirmation then returns to the list', async () => {
		stubBackend();
		render(Page);

		await user.click(await screen.findByRole('button', { name: 'Delete recipe' }));
		await user.click(await screen.findByRole('button', { name: 'Delete' }));

		await waitFor(() => expect(requestsOf('DELETE')).toHaveLength(1));
		expect(requestsOf('DELETE')[0][0]).toContain('/recipes/r1');
		await waitFor(() => expect(navigation.goto).toHaveBeenCalledWith('/recipes'));
	});
});
