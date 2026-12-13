import { render, screen } from '@testing-library/svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import StatsPlanner from '#lib/stats/StatsPlanner.svelte';

const fetchStub = vi.fn();

beforeEach(() => vi.stubGlobal('fetch', fetchStub));
afterEach(() => {
	fetchStub.mockReset();
	vi.unstubAllGlobals();
});

describe('StatsPlanner', () => {
	it('shows done / total per week, 0% when the week has no task', async () => {
		fetchStub.mockResolvedValue(
			new Response(
				JSON.stringify({
					weeks: [
						{ weekStart: '2026-12-07', total: 4, done: 3 },
						{ weekStart: '2026-12-14', total: 0, done: 0 }
					]
				})
			)
		);
		render(StatsPlanner);

		expect(await screen.findByText('3 / 4')).toBeInTheDocument();
		expect(screen.getByRole('progressbar', { name: 'Dec 7 – Dec 13' })).toHaveAttribute(
			'aria-valuenow',
			'75'
		);
		expect(screen.getByRole('progressbar', { name: 'Dec 14 – Dec 20' })).toHaveAttribute(
			'aria-valuenow',
			'0'
		);
	});
});
