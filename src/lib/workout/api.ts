import { jsonBody, request } from '#lib/shared/client.ts';
import type { WeekDay, WorkoutDay } from '#lib/workout/types.ts';

export function fetchWorkoutRoutine(): Promise<WorkoutDay[]> {
	return request('/workout-routine');
}

export function saveWorkoutDay(day: WeekDay, emoji: string, text: string): Promise<void> {
	return request(`/workout-routine/${day}`, { method: 'PUT', ...jsonBody({ emoji, text }) });
}
