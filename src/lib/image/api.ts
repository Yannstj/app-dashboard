import { request } from '#lib/shared/client.ts';
import type { ImageKind, UserImage } from '#lib/image/types.ts';

export function fetchImages(): Promise<UserImage[]> {
	return request('/images');
}

export function uploadImage(kind: ImageKind, file: File): Promise<UserImage> {
	const body = new FormData();
	body.append('file', file);
	// No Content-Type: the browser adds the multipart boundary itself
	return request(`/images?kind=${kind}`, { method: 'PUT', body });
}

export function resetImage(kind: ImageKind): Promise<void> {
	return request(`/images?kind=${kind}`, { method: 'DELETE' });
}
