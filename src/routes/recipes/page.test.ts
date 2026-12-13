import { render, screen, waitFor } from '@testing-library/svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { user } from '#lib/shared/testing/bits-ui.ts';
import Page from './+page.svelte';

const navigation = vi.hoisted(() => ({ goto: vi.fn() }));
vi.mock('$app/navigation', () => navigation);

const fetchStub = vi.fn();
const respond = (status: number, body?: unknown) =>
	new Response(body === undefined ? null : JSON.stringify(body), { status });

beforeEach(() => vi.stubGlobal('fetch', fetchStub));
afterEach(() => {
	fetchStub.mockReset();
	navigation.goto.mockReset();
	vi.unstubAllGlobals();
});

describe('My Recipes page', () => {
	it('lists recipes with their type, a default title for untitled ones', async () => {
		fetchStub.mockResolvedValue(
			respond(200, [
				{ id: 'a', title: 'Gnocchis', mealType: 'dinner', imageUrl: '' },
				{ id: 'b', title: '', mealType: 'breakfast', imageUrl: '' }
			])
		);
		render(Page);

		const gnocchis = await screen.findByRole('link', { name: /Gnocchis/ });
		expect(gnocchis).toHaveAttribute('href', '/recipes/a');
		expect(gnocchis).toHaveTextContent('Dinner');
		expect(screen.getByRole('link', { name: /New recipe/ })).toHaveAttribute('href', '/recipes/b');
	});

	it('creates an empty recipe then opens its page', async () => {
		fetchStub.mockImplementation(async (_url: string, init?: RequestInit) =>
			init?.method === 'POST' ? respond(201, { id: 'new' }) : respond(200, [])
		);
		render(Page);

		await user.click(await screen.findByRole('button', { name: 'New recipe' }));

		await waitFor(() => expect(navigation.goto).toHaveBeenCalledWith('/recipes/new'));
		const post = fetchStub.mock.calls.find(([, init]) => init?.method === 'POST')!;
		expect(JSON.parse(post[1].body)).toEqual({
			title: '',
			mealType: 'dinner',
			imageUrl: '',
			ingredients: '',
			instructions: ''
		});
	});

	it('shows the backend error when the list fails to load', async () => {
		fetchStub.mockResolvedValue(respond(500, { detail: 'Panne' }));
		render(Page);

		expect(await screen.findByRole('alert')).toHaveTextContent('Panne');
	});
});
