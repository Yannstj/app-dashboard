import { jsonBody, request } from '#lib/shared/client.ts';
import type { Goal, GoalDraft, VisionBoardImage } from '#lib/goal/types.ts';

export function fetchGoals(signal?: AbortSignal): Promise<Goal[]> {
	return request('/goals', { signal });
}

export function createGoal(draft: GoalDraft): Promise<{ id: string }> {
	return request('/goals', { method: 'POST', ...jsonBody(draft) });
}

export function updateGoal(goalId: string, draft: GoalDraft): Promise<void> {
	return request(`/goals/${goalId}`, { method: 'PUT', ...jsonBody(draft) });
}

export function deleteGoal(goalId: string): Promise<void> {
	return request(`/goals/${goalId}`, { method: 'DELETE' });
}

export function fetchVisionBoardImages(signal?: AbortSignal): Promise<VisionBoardImage[]> {
	return request('/vision-board-images', { signal });
}

export function addVisionBoardImage(imageUrl: string): Promise<{ id: string }> {
	return request('/vision-board-images', { method: 'POST', ...jsonBody({ imageUrl }) });
}

export function removeVisionBoardImage(imageId: string): Promise<void> {
	return request(`/vision-board-images/${imageId}`, { method: 'DELETE' });
}
