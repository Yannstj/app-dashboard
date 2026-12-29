import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { resetImage, uploadImage } from '#lib/image/api.ts';

const fetchStub = vi.fn();

beforeEach(() => {
	vi.stubGlobal('fetch', fetchStub);
	sessionStorage.clear();
});
afterEach(() => {
	fetchStub.mockReset();
	vi.unstubAllGlobals();
});

describe('images', () => {
	it('uploads the file as multipart form data, without forcing a content type', async () => {
		fetchStub.mockResolvedValueOnce(new Response(JSON.stringify({ id: 'a', kind: 'banner' })));
		const file = new File(['pixel'], 'banner.png', { type: 'image/png' });

		await uploadImage('banner', file);

		const [url, init] = fetchStub.mock.calls[0];
		expect(url).toBe('http://api.test/images?kind=banner');
		expect(init.method).toBe('PUT');
		expect((init.body as FormData).get('file')).toBeInstanceOf(File);
		expect(new Headers(init.headers).has('Content-Type')).toBe(false);
	});

	it('resets the image of a kind', async () => {
		fetchStub.mockResolvedValueOnce(new Response(null, { status: 204 }));

		await resetImage('profile');

		expect(fetchStub.mock.calls[0][0]).toBe('http://api.test/images?kind=profile');
		expect(fetchStub.mock.calls[0][1].method).toBe('DELETE');
	});
});
