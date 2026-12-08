import { toMonthParam } from './dates';
import type { Habit, HabitEntry, YearMonth } from './types';

const API_URL: string = import.meta.env.VITE_API_URL;

export class ApiError extends Error {
	constructor(
		readonly status: number,
		message: string
	) {
		super(message);
	}
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
	const response = await fetch(`${API_URL}${path}`, init);

	if (!response.ok) {
		// Le backend renvoie un ProblemDetail ({ detail }) pour les erreurs métier
		const problem = await response.json().catch(() => null);
		throw new ApiError(response.status, problem?.detail ?? `Erreur ${response.status}`);
	}

	return response.status === 204 ? (undefined as T) : response.json();
}

const jsonBody = (payload: unknown): RequestInit => ({
	headers: { 'Content-Type': 'application/json' },
	body: JSON.stringify(payload)
});

export function fetchHabits(signal?: AbortSignal): Promise<Habit[]> {
	return request('/habits', { signal });
}

export function fetchMonthEntries(month: YearMonth, signal?: AbortSignal): Promise<HabitEntry[]> {
	return request(`/habits/entries?month=${toMonthParam(month)}`, { signal });
}

export function createHabit(name: string, position: number): Promise<{ id: string }> {
	return request('/habits', { method: 'POST', ...jsonBody({ name, position }) });
}

export function renameHabit(habitId: string, name: string): Promise<void> {
	return request(`/habits/${habitId}/name`, { method: 'PUT', ...jsonBody({ name }) });
}

export function archiveHabit(habitId: string): Promise<void> {
	return request(`/habits/${habitId}/archive`, { method: 'POST' });
}

export function setEntry(habitId: string, date: string, done: boolean): Promise<void> {
	return request(`/habits/${habitId}/entries/${date}`, { method: 'PUT', ...jsonBody({ done }) });
}
