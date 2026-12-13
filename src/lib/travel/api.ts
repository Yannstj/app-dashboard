import { jsonBody, request } from '#lib/shared/client.ts';
import type { MasterTodo } from '#lib/shared/types.ts';
import type { PackingItem, PackingItemDraft, Trip, TripDraft } from '#lib/travel/types.ts';

export function fetchTrips(signal?: AbortSignal): Promise<Trip[]> {
	return request('/trips', { signal });
}

export function createTrip(draft: TripDraft): Promise<{ id: string }> {
	return request('/trips', { method: 'POST', ...jsonBody(draft) });
}

export function updateTrip(tripId: string, draft: TripDraft): Promise<void> {
	return request(`/trips/${tripId}`, { method: 'PUT', ...jsonBody(draft) });
}

export function deleteTrip(tripId: string): Promise<void> {
	return request(`/trips/${tripId}`, { method: 'DELETE' });
}

export function fetchBucketListItems(signal?: AbortSignal): Promise<MasterTodo[]> {
	return request('/bucket-list-items', { signal });
}

export function createBucketListItem(label: string): Promise<{ id: string }> {
	return request('/bucket-list-items', { method: 'POST', ...jsonBody({ label }) });
}

export function updateBucketListItem(itemId: string, label: string, done: boolean): Promise<void> {
	return request(`/bucket-list-items/${itemId}`, { method: 'PUT', ...jsonBody({ label, done }) });
}

export function deleteBucketListItem(itemId: string): Promise<void> {
	return request(`/bucket-list-items/${itemId}`, { method: 'DELETE' });
}

export function fetchPackingItems(signal?: AbortSignal): Promise<PackingItem[]> {
	return request('/packing-items', { signal });
}

export function createPackingItem(draft: PackingItemDraft): Promise<{ id: string }> {
	return request('/packing-items', { method: 'POST', ...jsonBody(draft) });
}

export function updatePackingItem(
	itemId: string,
	draft: PackingItemDraft & { done: boolean }
): Promise<void> {
	return request(`/packing-items/${itemId}`, { method: 'PUT', ...jsonBody(draft) });
}

export function deletePackingItem(itemId: string): Promise<void> {
	return request(`/packing-items/${itemId}`, { method: 'DELETE' });
}
