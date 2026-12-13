import { render, screen } from '@testing-library/svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Page from './+page.svelte';

const fetchStub = vi.fn();

beforeEach(() => {
	vi.stubGlobal('fetch', fetchStub);
	fetchStub.mockImplementation(async () => new Response('[]', { status: 200 }));
});
afterEach(() => {
	fetchStub.mockReset();
	vi.unstubAllGlobals();
});

describe('page Routines', () => {
	it('affiche les cinq routines', () => {
		render(Page);

		for (const title of [
			'Morning Routine',
			'Afternoon Routine',
			'Evening Routine',
			'Self-Care Routine',
			'Supplement Routine'
		]) {
			expect(screen.getByRole('heading', { name: title })).toBeInTheDocument();
		}
	});

	it('charge les habitudes de chaque catégorie de routine', async () => {
		render(Page);

		await vi.waitFor(() => {
			const categories = fetchStub.mock.calls
				.map(([url]) => new URL(url).searchParams.get('category'))
				.filter(Boolean);
			expect(categories.sort()).toEqual(
				['afternoon', 'evening', 'morning', 'self_care', 'supplement'].sort()
			);
		});
	});
});
