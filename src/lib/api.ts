import { toMonthParam } from './dates';
import type {
	CalendarEvent,
	CalendarEventDraft,
	DailyCheckIn,
	Habit,
	HabitCategory,
	HabitEntry,
	YearMonth
} from './types';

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

export function fetchCheckIn(date: string, signal?: AbortSignal): Promise<DailyCheckIn> {
	return request(`/check-ins/${date}`, { signal });
}

export function saveCheckIn(date: string, checkIn: DailyCheckIn): Promise<void> {
	return request(`/check-ins/${date}`, { method: 'PUT', ...jsonBody(checkIn) });
}

export function fetchEvents(month: YearMonth, signal?: AbortSignal): Promise<CalendarEvent[]> {
	return request(`/calendar-events?month=${toMonthParam(month)}`, { signal });
}

export function createEvent(date: string, draft: CalendarEventDraft): Promise<{ id: string }> {
	return request('/calendar-events', { method: 'POST', ...jsonBody({ date, ...draft }) });
}

export function updateEvent(eventId: string, draft: CalendarEventDraft): Promise<void> {
	return request(`/calendar-events/${eventId}`, { method: 'PUT', ...jsonBody(draft) });
}

export function deleteEvent(eventId: string): Promise<void> {
	return request(`/calendar-events/${eventId}`, { method: 'DELETE' });
}
