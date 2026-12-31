import { fireEvent, render, screen } from '@testing-library/svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { todayIso, weekDayOf } from '#lib/shared/dates.ts';
import { user } from '#lib/shared/testing/bits-ui.ts';
import MonthlyOverview from '#lib/planner/MonthlyOverview.svelte';

const fetchStub = vi.fn();
const respond = (status: number, body?: unknown) =>
	new Response(body === undefined ? null : JSON.stringify(body), { status });

const holidays = {
	id: 'p1',
	label: 'Holidays',
	color: 'pink',
	startDate: todayIso(),
	endDate: todayIso()
};

const session = {
	id: 'w1',
	calendar: 'workouts',
	date: todayIso(),
	startTime: '18:00',
	endTime: null,
	title: 'Run',
	status: 'planned',
	comment: null
};

function stubBackend() {
	fetchStub.mockImplementation(async (url: string, init?: RequestInit) => {
		const route = `${init?.method ?? 'GET'} ${new URL(url).pathname}`;
		if (route === 'GET /calendar-events') {
			const { searchParams } = new URL(url);
			const isSessionMonth =
				searchParams.get('calendar') === 'workouts' &&
				searchParams.get('month') === todayIso().slice(0, 7);
			return respond(200, isSessionMonth ? [session] : []);
		}
		if (route === 'GET /calendar-periods') return respond(200, [holidays]);
		return respond(route === 'POST /calendar-periods' ? 201 : 204, { id: 'new' });
	});
}

const requestsOf = (method: string) =>
	fetchStub.mock.calls.filter(([, init]) => init?.method === method);

beforeEach(() => {
	vi.stubGlobal('fetch', fetchStub);
	stubBackend();
});
afterEach(() => {
	fetchStub.mockReset();
	vi.unstubAllGlobals();
});

describe('MonthlyOverview events', () => {
	it('also loads the previous and the next month, whose days the grid shows', async () => {
		render(MonthlyOverview);

		await screen.findByRole('button', { name: /^Holidays/ });
		const monthOf = (offset: number) => {
			const day = new Date();
			day.setDate(1);
			day.setMonth(day.getMonth() + offset);
			return `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}`;
		};
		const requestedMonths = fetchStub.mock.calls
			.map(([url]) => new URL(url))
			.filter(
				(url) =>
					url.pathname === '/calendar-events' && url.searchParams.get('calendar') === 'general'
			)
			.map((url) => url.searchParams.get('month'));
		expect(requestedMonths.sort()).toEqual([monthOf(-1), monthOf(0), monthOf(1)].sort());
	});

	it('shows the workout sessions in the general calendar', async () => {
		render(MonthlyOverview);

		expect(await screen.findByRole('button', { name: /18:00 Run/ })).toBeInTheDocument();
	});

	it('shows the planned workout of the routine on each day of the workouts calendar', async () => {
		const routine = [{ day: weekDayOf(), emoji: '💪', text: 'Push-ups' }];
		render(MonthlyOverview, { calendar: 'workouts', title: 'Workouts', routine });

		expect((await screen.findAllByText(/Push-ups/)).length).toBeGreaterThan(0);
	});

	it('adds an event with a start and an end time', async () => {
		render(MonthlyOverview);

		await screen.findByRole('button', { name: /^Holidays/ });
		await user.click(document.querySelector<HTMLElement>('[data-bits-day][data-today]')!);
		await user.type(screen.getByLabelText('Title'), 'Dentiste');
		await fireEvent.input(screen.getByLabelText('Start time'), { target: { value: '14:30' } });
		await fireEvent.input(screen.getByLabelText('End time'), { target: { value: '15:30' } });
		await user.click(screen.getByRole('button', { name: 'Save' }));

		const [url, init] = requestsOf('POST')[0];
		expect(url).toContain('/calendar-events');
		expect(JSON.parse(init.body)).toMatchObject({
			title: 'Dentiste',
			startTime: '14:30',
			endTime: '15:30'
		});
	});

	it('refuses an end time before the start time', async () => {
		render(MonthlyOverview);

		await screen.findByRole('button', { name: /^Holidays/ });
		await user.click(document.querySelector<HTMLElement>('[data-bits-day][data-today]')!);
		await user.type(screen.getByLabelText('Title'), 'À l’envers');
		await fireEvent.input(screen.getByLabelText('Start time'), { target: { value: '15:30' } });
		await fireEvent.input(screen.getByLabelText('End time'), { target: { value: '14:30' } });
		await user.click(screen.getByRole('button', { name: 'Save' }));

		expect(requestsOf('POST')).toHaveLength(0);
	});
});

describe('MonthlyOverview periods', () => {
	it('lists the periods of the month and edits one', async () => {
		render(MonthlyOverview);

		await user.click(await screen.findByRole('button', { name: /^Holidays/ }));
		await user.clear(screen.getByLabelText('Label'));
		await user.type(screen.getByLabelText('Label'), 'Summer');
		await user.click(screen.getByRole('button', { name: 'Save' }));

		const [url, init] = requestsOf('PUT')[0];
		expect(url).toContain('/calendar-periods/p1');
		expect(JSON.parse(init.body)).toMatchObject({ label: 'Summer', color: 'pink' });
	});

	it('adds a period from a clicked day, with its label, color and dates', async () => {
		render(MonthlyOverview);

		await screen.findByRole('button', { name: /^Holidays/ });
		await user.click(document.querySelector<HTMLElement>('[data-bits-day][data-today]')!);
		await user.click(screen.getByRole('radio', { name: 'Period' }));
		await user.type(screen.getByLabelText('Label'), 'Course');
		await user.click(screen.getByRole('radio', { name: 'Blue' }));
		await user.click(screen.getByRole('button', { name: 'Save' }));

		const [url, init] = requestsOf('POST')[0];
		expect(url).toContain('/calendar-periods');
		expect(JSON.parse(init.body)).toEqual({
			label: 'Course',
			color: 'blue',
			startDate: todayIso(),
			endDate: todayIso()
		});
	});

	it('has no periods in the workouts calendar', async () => {
		render(MonthlyOverview, { calendar: 'workouts', title: 'Workouts' });

		await screen.findByRole('heading', { name: 'Workouts' });
		await user.click(document.querySelector<HTMLElement>('[data-bits-day][data-today]')!);
		expect(screen.getByRole('dialog', { name: 'New event' })).toBeInTheDocument();
		expect(screen.queryByRole('radio', { name: 'Period' })).not.toBeInTheDocument();
		expect(fetchStub.mock.calls.some(([url]) => String(url).includes('/calendar-periods'))).toBe(
			false
		);
	});
});
