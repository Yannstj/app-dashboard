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

describe('Routines page', () => {
	it('shows the five routines', () => {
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

	it('loads the habits of each routine category', async () => {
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
