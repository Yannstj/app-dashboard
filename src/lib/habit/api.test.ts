import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
	archiveHabit,
	createHabit,
	fetchHabits,
	fetchMonthEntries,
	renameHabit,
	setEntry
} from '#lib/habit/api.ts';

const fetchStub = vi.fn();

const jsonResponse = (status: number, body?: unknown) =>
	new Response(body === undefined ? null : JSON.stringify(body), { status });

beforeEach(() => {
	vi.stubGlobal('fetch', fetchStub);
	sessionStorage.clear();
});
afterEach(() => {
	fetchStub.mockReset();
	vi.unstubAllGlobals();
});

describe('reads', () => {
	it('fetches habits', async () => {
		fetchStub.mockResolvedValue(jsonResponse(200, [{ id: 'a', name: 'Sport', position: 1 }]));

		await expect(fetchHabits('tracker')).resolves.toEqual([
			{ id: 'a', name: 'Sport', position: 1 }
		]);
		expect(fetchStub.mock.calls[0][0]).toBe('http://api.test/habits?category=tracker');
	});

	it('requests entries with the month in yyyy-MM format', async () => {
		fetchStub.mockResolvedValue(jsonResponse(200, []));

		await fetchMonthEntries({ year: 2026, month: 3 });

		expect(fetchStub.mock.calls[0][0]).toBe('http://api.test/habits/entries?month=2026-03');
	});
});

describe('writes', () => {
	it('creates a habit with a JSON body', async () => {
		fetchStub.mockResolvedValue(jsonResponse(201, { id: 'new' }));

		await expect(createHabit('Lecture', 2, 'tracker')).resolves.toEqual({ id: 'new' });

		const [url, init] = fetchStub.mock.calls[0];
		expect(url).toBe('http://api.test/habits');
		expect(init.method).toBe('POST');
		expect(JSON.parse(init.body)).toEqual({ name: 'Lecture', position: 2, category: 'tracker' });
	});

	it('checks a day, 204 response without body', async () => {
		fetchStub.mockResolvedValue(jsonResponse(204));

		await expect(setEntry('a', '2026-03-05', true)).resolves.toBeUndefined();

		const [url, init] = fetchStub.mock.calls[0];
		expect(url).toBe('http://api.test/habits/a/entries/2026-03-05');
		expect(init.method).toBe('PUT');
		expect(JSON.parse(init.body)).toEqual({ done: true });
	});

	it('renames a habit', async () => {
		fetchStub.mockResolvedValue(jsonResponse(204));

		await renameHabit('a', 'Méditation');

		const [url, init] = fetchStub.mock.calls[0];
		expect(url).toBe('http://api.test/habits/a/name');
		expect(init.method).toBe('PUT');
		expect(JSON.parse(init.body)).toEqual({ name: 'Méditation' });
	});

	it('archives a habit', async () => {
		fetchStub.mockResolvedValue(jsonResponse(204));

		await archiveHabit('a');

		const [url, init] = fetchStub.mock.calls[0];
		expect(url).toBe('http://api.test/habits/a/archive');
		expect(init.method).toBe('POST');
	});
});
