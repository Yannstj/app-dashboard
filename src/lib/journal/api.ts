import { jsonBody, request } from '#lib/shared/client.ts';
import type { DailyCheckInData, JournalEntry, JournalEntrySummary } from '#lib/journal/types.ts';

export function fetchCheckIn(date: string, signal?: AbortSignal): Promise<DailyCheckInData> {
	return request(`/check-ins/${date}`, { signal });
}

export function saveCheckIn(date: string, checkIn: DailyCheckInData): Promise<void> {
	return request(`/check-ins/${date}`, { method: 'PUT', ...jsonBody(checkIn) });
}

export function fetchJournalEntries(signal?: AbortSignal): Promise<JournalEntrySummary[]> {
	return request('/journal-entries', { signal });
}

export function fetchJournalEntry(entryId: string, signal?: AbortSignal): Promise<JournalEntry> {
	return request(`/journal-entries/${entryId}`, { signal });
}

export function createJournalEntry(title: string, content: string): Promise<{ id: string }> {
	return request('/journal-entries', { method: 'POST', ...jsonBody({ title, content }) });
}

export function saveJournalEntry(entryId: string, title: string, content: string): Promise<void> {
	return request(`/journal-entries/${entryId}`, {
		method: 'PUT',
		...jsonBody({ title, content })
	});
}

export function deleteJournalEntry(entryId: string): Promise<void> {
	return request(`/journal-entries/${entryId}`, { method: 'DELETE' });
}

export function fetchNoteToSelf(signal?: AbortSignal): Promise<string> {
	return request<{ content: string }>('/note-to-self', { signal }).then((note) => note.content);
}

export function saveNoteToSelf(content: string): Promise<void> {
	return request('/note-to-self', { method: 'PUT', ...jsonBody({ content }) });
}
