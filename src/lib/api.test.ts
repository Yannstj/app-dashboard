import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
	ApiError,
	archiveHabit,
	createHabit,
	fetchCheckIn,
	fetchHabits,
	fetchMonthEntries,
	renameHabit,
	saveCheckIn,
	setEntry
} from './api';

const fetchStub = vi.fn();

const jsonResponse = (status: number, body?: unknown) =>
	new Response(body === undefined ? null : JSON.stringify(body), { status });

beforeEach(() => vi.stubGlobal('fetch', fetchStub));
afterEach(() => {
	fetchStub.mockReset();
	vi.unstubAllGlobals();
});

describe('check-in', () => {
	it('lit et écrit le check-in d’une date', async () => {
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

describe('lectures', () => {
	it('récupère les habitudes', async () => {
		fetchStub.mockResolvedValue(jsonResponse(200, [{ id: 'a', name: 'Sport', position: 1 }]));

		await expect(fetchHabits('tracker')).resolves.toEqual([
			{ id: 'a', name: 'Sport', position: 1 }
		]);
		expect(fetchStub).toHaveBeenCalledWith('http://api.test/habits?category=tracker', {
			signal: undefined
		});
	});

	it('demande les entrées avec le mois au format yyyy-MM', async () => {
		fetchStub.mockResolvedValue(jsonResponse(200, []));

		await fetchMonthEntries({ year: 2026, month: 3 });

		expect(fetchStub.mock.calls[0][0]).toBe('http://api.test/habits/entries?month=2026-03');
	});
});

describe('écritures', () => {
	it('crée une habitude avec un corps JSON', async () => {
		fetchStub.mockResolvedValue(jsonResponse(201, { id: 'new' }));

		await expect(createHabit('Lecture', 2, 'tracker')).resolves.toEqual({ id: 'new' });

		const [url, init] = fetchStub.mock.calls[0];
		expect(url).toBe('http://api.test/habits');
		expect(init.method).toBe('POST');
		expect(JSON.parse(init.body)).toEqual({ name: 'Lecture', position: 2, category: 'tracker' });
	});

	it('coche un jour, réponse 204 sans corps', async () => {
		fetchStub.mockResolvedValue(jsonResponse(204));

		await expect(setEntry('a', '2026-03-05', true)).resolves.toBeUndefined();

		const [url, init] = fetchStub.mock.calls[0];
		expect(url).toBe('http://api.test/habits/a/entries/2026-03-05');
		expect(init.method).toBe('PUT');
		expect(JSON.parse(init.body)).toEqual({ done: true });
	});

	it('renomme une habitude', async () => {
		fetchStub.mockResolvedValue(jsonResponse(204));

		await renameHabit('a', 'Méditation');

		const [url, init] = fetchStub.mock.calls[0];
		expect(url).toBe('http://api.test/habits/a/name');
		expect(init.method).toBe('PUT');
		expect(JSON.parse(init.body)).toEqual({ name: 'Méditation' });
	});

	it('archive une habitude', async () => {
		fetchStub.mockResolvedValue(jsonResponse(204));

		await archiveHabit('a');

		const [url, init] = fetchStub.mock.calls[0];
		expect(url).toBe('http://api.test/habits/a/archive');
		expect(init.method).toBe('POST');
	});
});

describe('erreurs', () => {
	it('remonte le detail du ProblemDetail', async () => {
		fetchStub.mockResolvedValue(jsonResponse(409, { detail: 'Position déjà prise' }));

		const failure = await createHabit('x', 1, 'tracker').catch((cause) => cause);

		expect(failure).toBeInstanceOf(ApiError);
		expect(failure.status).toBe(409);
		expect(failure.message).toBe('Position déjà prise');
	});

	it('utilise un message générique quand la réponse n’est pas du JSON', async () => {
		fetchStub.mockResolvedValue(new Response('boom', { status: 500 }));

		await expect(fetchHabits('tracker')).rejects.toThrow('Erreur 500');
	});
});
