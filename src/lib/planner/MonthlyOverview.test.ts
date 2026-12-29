import { fireEvent, render, screen } from '@testing-library/svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { todayIso } from '#lib/shared/dates.ts';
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

function stubBackend() {
	fetchStub.mockImplementation(async (url: string, init?: RequestInit) => {
		const route = `${init?.method ?? 'GET'} ${new URL(url).pathname}`;
		if (route === 'GET /calendar-events') return respond(200, []);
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
