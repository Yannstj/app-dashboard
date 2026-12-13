import { jsonBody, request } from '#lib/shared/client.ts';
import type {
	Book,
	BookDraft,
	Media,
	MediaDraft,
	MediaKind,
	ReadingList,
	ReadingListItem
} from '#lib/media/types.ts';

export function fetchBooks(signal?: AbortSignal): Promise<Book[]> {
	return request('/books', { signal });
}

export function createBook(draft: BookDraft): Promise<{ id: string }> {
	return request('/books', { method: 'POST', ...jsonBody(draft) });
}

export function updateBook(bookId: string, draft: BookDraft): Promise<void> {
	return request(`/books/${bookId}`, { method: 'PUT', ...jsonBody(draft) });
}

export function deleteBook(bookId: string): Promise<void> {
	return request(`/books/${bookId}`, { method: 'DELETE' });
}

export function fetchReadingListItems(signal?: AbortSignal): Promise<ReadingListItem[]> {
	return request('/reading-list-items', { signal });
}

export function createReadingListItem(list: ReadingList, emoji: string): Promise<{ id: string }> {
	return request('/reading-list-items', { method: 'POST', ...jsonBody({ list, emoji, text: '' }) });
}

export function updateReadingListItem(itemId: string, emoji: string, text: string): Promise<void> {
	return request(`/reading-list-items/${itemId}`, { method: 'PUT', ...jsonBody({ emoji, text }) });
}

export function deleteReadingListItem(itemId: string): Promise<void> {
	return request(`/reading-list-items/${itemId}`, { method: 'DELETE' });
}

export function fetchMedia(signal?: AbortSignal): Promise<Media[]> {
	return request('/media', { signal });
}

export function createMedia(kind: MediaKind, draft: MediaDraft): Promise<{ id: string }> {
	return request('/media', { method: 'POST', ...jsonBody({ kind, ...draft }) });
}

export function updateMedia(mediaId: string, draft: MediaDraft): Promise<void> {
	return request(`/media/${mediaId}`, { method: 'PUT', ...jsonBody(draft) });
}

export function deleteMedia(mediaId: string): Promise<void> {
	return request(`/media/${mediaId}`, { method: 'DELETE' });
}
