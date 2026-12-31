import { render, screen } from '@testing-library/svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import TodaySummary from '#lib/home/TodaySummary.svelte';
import { notifyChange } from '#lib/shared/changes.svelte.ts';

const fetchStub = vi.fn();
const respond = (status: number, body?: unknown) =>
	new Response(body === undefined ? null : JSON.stringify(body), { status });

// Monday 14 December 2026
const MONDAY = new Date(2026, 11, 14, 9);

const backend: Record<string, unknown> = {
	'/planner/weeks/2026-12-14': {
		tasks: [
			{ id: 't1', day: 'monday', label: 'Call the bank', done: false },
			{ id: 't2', day: 'monday', label: 'Send invoice', done: true },
			{ id: 't3', day: 'tuesday', label: 'Not today', done: false }
		],
		highlights: [{ id: 'h1', day: 'monday', emoji: '🎯', text: 'Finish the report' }]
	},
	'/calendar-events?calendar=general': [
		{ id: 'e1', calendar: 'general', date: '2026-12-14', title: 'Dentist', status: 'planned' },
		{ id: 'e2', calendar: 'general', date: '2026-12-20', title: 'Later', status: 'planned' }
	],
	'/calendar-events?calendar=workouts': [] as unknown[],
	'/workout-routine': [
		{ day: 'monday', emoji: '💪', text: 'Push-ups' },
		{ day: 'tuesday', emoji: '', text: '' }
	],
	'/habits?category=tracker': [
		{ id: 'a', name: 'Read', position: 1, category: 'tracker' },
		{ id: 'b', name: 'Sport', position: 2, category: 'tracker' }
	],
	'/habits?category=morning': [
		{ id: 'c', name: 'Stretch', position: 1, category: 'morning' },
		{ id: 'd', name: 'Journal', position: 2, category: 'morning' }
	],
	'/habits?category=afternoon': [],
	'/habits?category=self_care': [],
	'/habits?category=supplement': [],
	'/habits?category=evening': [{ id: 'e', name: 'Floss', position: 1, category: 'evening' }],
	'/habits/entries': [
		{ habitId: 'a', date: '2026-12-14', done: true },
		{ habitId: 'b', date: '2026-12-13', done: true },
		{ habitId: 'c', date: '2026-12-14', done: true },
		{ habitId: 'e', date: '2026-12-14', done: true }
	]
};

function stubBackend() {
	fetchStub.mockImplementation(async (url: string) => {
		const path = Object.keys(backend).find((candidate) => url.includes(candidate));
		return path ? respond(200, backend[path]) : respond(404);
	});
}

beforeEach(() => {
	vi.stubGlobal('fetch', fetchStub);
	vi.useFakeTimers({ toFake: ['Date'] });
	vi.setSystemTime(MONDAY);
});
afterEach(() => {
	backend['/calendar-events?calendar=workouts'] = [];
	vi.useRealTimers();
	fetchStub.mockReset();
	vi.unstubAllGlobals();
});

describe('TodaySummary', () => {
	it('shows only what concerns today', async () => {
		stubBackend();
		render(TodaySummary);

		expect(await screen.findByText(/Call the bank/)).toBeInTheDocument();
		expect(screen.getByText(/Send invoice/)).toBeInTheDocument();
		expect(screen.queryByText('Not today')).not.toBeInTheDocument();
		expect(screen.getByText(/Finish the report/)).toBeInTheDocument();
		expect(screen.getByText('Dentist')).toBeInTheDocument();
		expect(screen.queryByText('Later')).not.toBeInTheDocument();
		expect(screen.getByText(/Push-ups/)).toBeInTheDocument();
		expect(screen.getByText('1 of 2 done')).toBeInTheDocument();
		expect(screen.getByText('2 of 3 done')).toBeInTheDocument();
	});

	it('shows the logged workout sessions instead of the routine plan', async () => {
		backend['/calendar-events?calendar=workouts'] = [
			{
				id: 'w1',
				calendar: 'workouts',
				date: '2026-12-14',
				startTime: '18:00',
				title: 'Run',
				status: 'done'
			},
			{ id: 'w2', calendar: 'workouts', date: '2026-12-20', title: 'Later run', status: 'planned' }
		];
		stubBackend();
		render(TodaySummary);

		expect(await screen.findByText(/18:00 Run/)).toBeInTheDocument();
		expect(screen.queryByText('Later run')).not.toBeInTheDocument();
		expect(screen.queryByText(/Push-ups/)).not.toBeInTheDocument();
	});

	it('reloads when another component signals a change', async () => {
		stubBackend();
		render(TodaySummary);
		await screen.findByText('Dentist');
		backend['/calendar-events?calendar=general'] = [
			{ id: 'e3', calendar: 'general', date: '2026-12-14', title: 'Lunch', status: 'planned' }
		];

		notifyChange();

		expect(await screen.findByText('Lunch')).toBeInTheDocument();
		expect(screen.queryByText('Dentist')).not.toBeInTheDocument();
	});

	it('shows empty states on a quiet day', async () => {
		fetchStub.mockImplementation(async (url: string) =>
			respond(200, url.includes('/planner') ? { tasks: [], highlights: [] } : [])
		);
		render(TodaySummary);

		expect(await screen.findByText('No tasks today')).toBeInTheDocument();
		expect(screen.getByText('No highlights today')).toBeInTheDocument();
		expect(screen.getByText('No events today')).toBeInTheDocument();
		expect(screen.getByText('Rest day')).toBeInTheDocument();
		expect(screen.getAllByText('0 of 0 done')).toHaveLength(2);
	});

	it('shows the API error', async () => {
		// One response per call: a body can only be read once
		fetchStub.mockImplementation(async () => respond(500, { detail: 'Database unavailable' }));
		render(TodaySummary);

		expect(await screen.findByRole('alert')).toHaveTextContent('Database unavailable');
	});
});
