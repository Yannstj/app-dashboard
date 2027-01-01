import { jsonBody, request } from '#lib/shared/client.ts';
import { toMonthParam } from '#lib/shared/dates.ts';
import type {
	CalendarEvent,
	CalendarEventDraft,
	CalendarKind,
	CalendarPeriod,
	CalendarPeriodDraft,
	PlannerDay,
	WeekPlan
} from '#lib/planner/types.ts';
import type { MasterTodo, YearMonth } from '#lib/shared/types.ts';

export function fetchEvents(
	calendar: CalendarKind,
	month: YearMonth,
	signal?: AbortSignal
): Promise<CalendarEvent[]> {
	return request(`/calendar-events?calendar=${calendar}&month=${toMonthParam(month)}`, { signal });
}

export function createEvent(
	calendar: CalendarKind,
	date: string,
	draft: CalendarEventDraft
): Promise<{ id: string }> {
	return request('/calendar-events', {
		method: 'POST',
		...jsonBody({ calendar, date, ...draft })
	});
}

export function updateEvent(eventId: string, draft: CalendarEventDraft): Promise<void> {
	return request(`/calendar-events/${eventId}`, { method: 'PUT', ...jsonBody(draft) });
}

export function deleteEvent(eventId: string): Promise<void> {
	return request(`/calendar-events/${eventId}`, { method: 'DELETE' });
}

export function fetchPeriods(month: YearMonth, signal?: AbortSignal): Promise<CalendarPeriod[]> {
	return request(`/calendar-periods?month=${toMonthParam(month)}`, { signal });
}

export function createPeriod(draft: CalendarPeriodDraft): Promise<{ id: string }> {
	return request('/calendar-periods', { method: 'POST', ...jsonBody(draft) });
}

export function updatePeriod(periodId: string, draft: CalendarPeriodDraft): Promise<void> {
	return request(`/calendar-periods/${periodId}`, { method: 'PUT', ...jsonBody(draft) });
}

export function deletePeriod(periodId: string): Promise<void> {
	return request(`/calendar-periods/${periodId}`, { method: 'DELETE' });
}

export function fetchMasterTodos(signal?: AbortSignal): Promise<MasterTodo[]> {
	return request('/master-todos', { signal });
}

export function createMasterTodo(label: string): Promise<{ id: string }> {
	return request('/master-todos', { method: 'POST', ...jsonBody({ label }) });
}

export function updateMasterTodo(todoId: string, label: string, done: boolean): Promise<void> {
	return request(`/master-todos/${todoId}`, { method: 'PUT', ...jsonBody({ label, done }) });
}

export function reorderMasterTodos(todoIds: string[]): Promise<void> {
	return request('/master-todos/order', { method: 'PUT', ...jsonBody({ ids: todoIds }) });
}

export function deleteMasterTodo(todoId: string): Promise<void> {
	return request(`/master-todos/${todoId}`, { method: 'DELETE' });
}

export function fetchWeek(weekStart: string, signal?: AbortSignal): Promise<WeekPlan> {
	return request(`/planner/weeks/${weekStart}`, { signal });
}

export function addTask(weekStart: string, day: PlannerDay): Promise<{ id: string }> {
	return request('/planner/tasks', {
		method: 'POST',
		...jsonBody({ weekStart, day, label: '' })
	});
}

export function updateTask(taskId: string, label: string, done: boolean): Promise<void> {
	return request(`/planner/tasks/${taskId}`, { method: 'PUT', ...jsonBody({ label, done }) });
}

export function deleteTask(taskId: string): Promise<void> {
	return request(`/planner/tasks/${taskId}`, { method: 'DELETE' });
}

export function addHighlight(
	weekStart: string,
	day: PlannerDay,
	emoji: string
): Promise<{ id: string }> {
	return request('/planner/highlights', {
		method: 'POST',
		...jsonBody({ weekStart, day, emoji, text: '' })
	});
}

export function updateHighlight(highlightId: string, emoji: string, text: string): Promise<void> {
	return request(`/planner/highlights/${highlightId}`, {
		method: 'PUT',
		...jsonBody({ emoji, text })
	});
}

export function deleteHighlight(highlightId: string): Promise<void> {
	return request(`/planner/highlights/${highlightId}`, { method: 'DELETE' });
}
