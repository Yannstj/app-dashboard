import { render, screen } from '@testing-library/svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import StatsHabits from '#lib/stats/StatsHabits.svelte';

const fetchStub = vi.fn();
const respond = (status: number, body?: unknown) => new Response(JSON.stringify(body), { status });

const stats = {
	year: 2026,
	monthlyRates: [
		{ month: 11, done: 10, possible: 20, rate: 50 },
		{ month: 12, done: 9, possible: 10, rate: 90 }
	],
	habits: [
		{ id: 'h1', name: 'Run', done: 5, possible: 10, rate: 50, currentStreak: 3, bestStreak: 8 },
		{ id: 'h2', name: 'Read', done: 9, possible: 10, rate: 90, currentStreak: 5, bestStreak: 6 }
	]
};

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

describe('StatsHabits', () => {
	it('shows the current month rate and the best streaks for the current year', async () => {
		fetchStub.mockResolvedValue(respond(200, stats));
		render(StatsHabits, { year: 2026 });

		expect(await screen.findByText('This month')).toBeInTheDocument();
		expect(screen.getByText('90%', { selector: 'dd' })).toBeInTheDocument();
		expect(screen.getByText('Best streak (days)').previousElementSibling).toHaveTextContent('8');
		expect(
			screen.getByText('Longest current streak (days)').previousElementSibling
		).toHaveTextContent('5');
		expect(screen.getByText('Current streak: 3 days · Best streak: 8 days')).toBeInTheDocument();
	});

	it('shows the average rate of the year for a past year', async () => {
		fetchStub.mockResolvedValue(respond(200, stats));
		render(StatsHabits, { year: 2025 });

		expect(await screen.findByText('Average rate')).toBeInTheDocument();
		expect(screen.getByText('63%', { selector: 'dd' })).toBeInTheDocument();
	});

	it('shows the API error', async () => {
		fetchStub.mockResolvedValue(respond(500, { detail: 'Stats unavailable' }));
		render(StatsHabits, { year: 2026 });

		expect(await screen.findByRole('alert')).toHaveTextContent('Stats unavailable');
	});
});
