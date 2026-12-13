import { jsonBody, request } from '#lib/shared/client.ts';
import { toMonthParam } from '#lib/shared/dates.ts';
import type { Habit, HabitCategory, HabitEntry, PriorityHabit } from '#lib/habit/types.ts';
import type { YearMonth } from '#lib/shared/types.ts';

export function fetchHabits(category: HabitCategory, signal?: AbortSignal): Promise<Habit[]> {
	return request(`/habits?category=${category}`, { signal });
}

export function fetchMonthEntries(month: YearMonth, signal?: AbortSignal): Promise<HabitEntry[]> {
	return request(`/habits/entries?month=${toMonthParam(month)}`, { signal });
}

export function createHabit(
	name: string,
	position: number,
	category: HabitCategory
): Promise<{ id: string }> {
	return request('/habits', { method: 'POST', ...jsonBody({ name, position, category }) });
}

export function renameHabit(habitId: string, name: string): Promise<void> {
	return request(`/habits/${habitId}/name`, { method: 'PUT', ...jsonBody({ name }) });
}

export function archiveHabit(habitId: string): Promise<void> {
	return request(`/habits/${habitId}/archive`, { method: 'POST' });
}

export function deleteHabit(habitId: string): Promise<void> {
	return request(`/habits/${habitId}`, { method: 'DELETE' });
}

export function setEntry(habitId: string, date: string, done: boolean): Promise<void> {
	return request(`/habits/${habitId}/entries/${date}`, { method: 'PUT', ...jsonBody({ done }) });
}

export function fetchPriorityHabits(signal?: AbortSignal): Promise<PriorityHabit[]> {
	return request('/priority-habits', { signal });
}

export function createPriorityHabit(emoji: string): Promise<{ id: string }> {
	return request('/priority-habits', { method: 'POST', ...jsonBody({ emoji, text: '' }) });
}

export function updatePriorityHabit(habitId: string, emoji: string, text: string): Promise<void> {
	return request(`/priority-habits/${habitId}`, { method: 'PUT', ...jsonBody({ emoji, text }) });
}

export function deletePriorityHabit(habitId: string): Promise<void> {
	return request(`/priority-habits/${habitId}`, { method: 'DELETE' });
}
