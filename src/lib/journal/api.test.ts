import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchCheckIn, saveCheckIn } from '#lib/journal/api.ts';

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

describe('check-in', () => {
	it('reads and writes the check-in of a date', async () => {
		const checkIn = {
			gratitude: 'a',
			affirmation: 'b',
			breakfast: '',
			lunch: '',
			dinner: '',
			snacks: ''
		};
		fetchStub
			.mockResolvedValueOnce(jsonResponse(200, checkIn))
			.mockResolvedValueOnce(jsonResponse(204));

		await expect(fetchCheckIn('2026-12-11')).resolves.toEqual(checkIn);
		await saveCheckIn('2026-12-11', checkIn);

		expect(fetchStub.mock.calls[1][0]).toBe('http://api.test/check-ins/2026-12-11');
		expect(fetchStub.mock.calls[1][1].method).toBe('PUT');
	});
});
