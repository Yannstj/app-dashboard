import { render, screen, waitFor } from '@testing-library/svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { user } from '#lib/testing/open-menu.ts';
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

describe('page My Recipes', () => {
	it('liste les recettes avec leur type, un titre par défaut pour celles sans titre', async () => {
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
		expect(screen.getByRole('link', { name: /Nouvelle recette/ })).toHaveAttribute(
			'href',
			'/recipes/b'
		);
	});

	it('crée une recette vide puis ouvre sa page', async () => {
		fetchStub.mockImplementation(async (_url: string, init?: RequestInit) =>
			init?.method === 'POST' ? respond(201, { id: 'new' }) : respond(200, [])
		);
		render(Page);

		await user.click(await screen.findByRole('button', { name: 'Nouvelle recette' }));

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

	it('affiche l’erreur du backend quand la liste ne charge pas', async () => {
		fetchStub.mockResolvedValue(respond(500, { detail: 'Panne' }));
		render(Page);

		expect(await screen.findByRole('alert')).toHaveTextContent('Panne');
	});
});
