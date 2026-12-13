import { render, screen, waitFor } from '@testing-library/svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { user } from '#lib/shared/testing/bits-ui.ts';
import Page from './+page.svelte';

const fetchStub = vi.fn();
const respond = (status: number, body?: unknown) => new Response(JSON.stringify(body), { status });

const perMonth = (first: number) => [first, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

function stubBackend(booksStatus = 200) {
	fetchStub.mockImplementation(async (url: string) => {
		const { pathname, searchParams } = new URL(url);
		const year = Number(searchParams.get('year'));
		if (pathname === '/stats/habits') return respond(200, { year, monthlyRates: [], habits: [] });
		if (pathname === '/stats/books') {
			return booksStatus === 200
				? respond(200, { year, total: 7, averageRating: 4.5, perMonth: perMonth(2) })
				: respond(booksStatus, { detail: 'Books stats failed' });
		}
		if (pathname === '/stats/media') {
			return respond(200, {
				year,
				movies: 3,
				tvShows: 2,
				averageRating: null,
				perMonth: perMonth(0)
			});
		}
		return respond(200, { weeks: [] });
	});
}

const requestedYears = (path: string) =>
	fetchStub.mock.calls
		.map(([url]) => new URL(url))
		.filter((url) => url.pathname === path)
		.map((url) => url.searchParams.get('year'));

beforeEach(() => {
	vi.stubGlobal('fetch', fetchStub);
	vi.useFakeTimers({ toFake: ['Date'] });
	vi.setSystemTime(new Date(2026, 11, 13));
});
afterEach(() => {
	vi.useRealTimers();
	fetchStub.mockReset();
	vi.unstubAllGlobals();
});

describe('Stats page', () => {
	it('shows the four sections with their figures', async () => {
		stubBackend();
		render(Page);

		expect(await screen.findByText('7')).toBeInTheDocument();
		expect(screen.getByText('★★★★½')).toBeInTheDocument();
		expect(screen.getByText('No rating yet')).toBeInTheDocument();
		for (const name of ['Habits', 'Books', 'TV/Movies', 'Planner']) {
			expect(screen.getByRole('heading', { name })).toBeInTheDocument();
		}
	});

	it('reloads the year-based sections when the year changes', async () => {
		stubBackend();
		render(Page);
		await screen.findByText('7');

		await user.click(screen.getByRole('button', { name: 'Previous year' }));

		await waitFor(() => expect(requestedYears('/stats/books')).toEqual(['2026', '2025']));
		expect(requestedYears('/stats/habits')).toEqual(['2026', '2025']);
		expect(requestedYears('/stats/media')).toEqual(['2026', '2025']);
	});

	it('shows the error of a section without blocking the others', async () => {
		stubBackend(500);
		render(Page);

		expect(await screen.findByRole('alert')).toHaveTextContent('Books stats failed');
		expect(await screen.findByText('Movies')).toBeInTheDocument();
	});
});
