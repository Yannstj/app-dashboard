import { request } from '#lib/shared/client.ts';
import type { BookStats, HabitStats, MediaStats, PlannerStats } from '#lib/stats/types.ts';

export function fetchHabitStats(year: number, signal?: AbortSignal): Promise<HabitStats> {
	return request(`/stats/habits?year=${year}`, { signal });
}

export function fetchBookStats(year: number, signal?: AbortSignal): Promise<BookStats> {
	return request(`/stats/books?year=${year}`, { signal });
}

export function fetchMediaStats(year: number, signal?: AbortSignal): Promise<MediaStats> {
	return request(`/stats/media?year=${year}`, { signal });
}

export function fetchPlannerStats(signal?: AbortSignal): Promise<PlannerStats> {
	return request('/stats/planner', { signal });
}
