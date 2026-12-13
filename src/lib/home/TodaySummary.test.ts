import { render, screen } from '@testing-library/svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import TodaySummary from '#lib/home/TodaySummary.svelte';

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
	'/calendar-events': [
		{ id: 'e1', calendar: 'general', date: '2026-12-14', title: 'Dentist', status: 'planned' },
		{ id: 'e2', calendar: 'general', date: '2026-12-20', title: 'Later', status: 'planned' }
	],
	'/workout-routine': [
		{ day: 'monday', emoji: '💪', text: 'Push-ups' },
		{ day: 'tuesday', emoji: '', text: '' }
	],
	'/habits?': [
		{ id: 'a', name: 'Read', position: 1, category: 'tracker' },
		{ id: 'b', name: 'Sport', position: 2, category: 'tracker' }
	],
	'/habits/entries': [
		{ habitId: 'a', date: '2026-12-14', done: true },
		{ habitId: 'b', date: '2026-12-13', done: true }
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
		expect(screen.getByText('0 of 0 done')).toBeInTheDocument();
	});

	it('shows the API error', async () => {
		// One response per call: a body can only be read once
		fetchStub.mockImplementation(async () => respond(500, { detail: 'Database unavailable' }));
		render(TodaySummary);

		expect(await screen.findByRole('alert')).toHaveTextContent('Database unavailable');
	});
});
