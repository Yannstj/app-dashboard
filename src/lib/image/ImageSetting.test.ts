import { render, screen, waitFor } from '@testing-library/svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import { user } from '#lib/shared/testing/bits-ui.ts';
import ImageSetting from '#lib/image/ImageSetting.svelte';
import { loadImages } from '#lib/image/images.svelte.ts';

const fetchStub = vi.fn();
const respond = (status: number, body?: unknown) =>
	new Response(body === undefined ? null : JSON.stringify(body), { status });

// The fake backend keeps the uploaded banner, as the real one does
let uploaded: { id: string; kind: string }[] = [];

beforeEach(async () => {
	uploaded = [];
	vi.stubGlobal('fetch', fetchStub);
	fetchStub.mockImplementation(async (url: string, init?: RequestInit) => {
		const method = init?.method ?? 'GET';
		if (method === 'PUT') {
			uploaded = [{ id: 'new-banner', kind: 'banner' }];
			return respond(200, uploaded[0]);
		}
		if (method === 'DELETE') {
			uploaded = [];
			return respond(204);
		}
		return respond(200, uploaded);
	});
	await loadImages();
	fetchStub.mockClear();
});
afterEach(() => vi.unstubAllGlobals());

const requestsOf = (method: string) =>
	fetchStub.mock.calls.filter(([, init]) => init?.method === method);

const props = {
	kind: 'banner',
	title: 'Banner',
	hint: 'Shown on every page',
	previewClass: 'h-32'
} as const;

// The browser filter of the file picker (accept) is bypassed to try a file it would not let through
const picker = userEvent.setup({ applyAccept: false });
const choose = (file: File) => picker.upload(screen.getByLabelText('Banner file'), file);

describe('ImageSetting', () => {
	it('uploads the chosen image and offers to reset it', async () => {
		render(ImageSetting, props);
		expect(screen.queryByRole('button', { name: 'Reset to default' })).not.toBeInTheDocument();

		await choose(new File(['pixel'], 'banner.png', { type: 'image/png' }));

		await screen.findByRole('button', { name: 'Reset to default' });
		expect(requestsOf('PUT')).toHaveLength(1);
		expect(screen.getByRole('img')).toHaveAttribute('src', 'http://api.test/images/new-banner');
	});

	it('goes back to the default image on reset', async () => {
		render(ImageSetting, props);
		await choose(new File(['pixel'], 'banner.png', { type: 'image/png' }));

		await user.click(await screen.findByRole('button', { name: 'Reset to default' }));

		await waitFor(() => expect(screen.queryByRole('img')).not.toBeInTheDocument());
		expect(requestsOf('DELETE')).toHaveLength(1);
		expect(screen.getByText('Default image')).toBeInTheDocument();
	});

	it('refuses a file that is not an accepted image, without calling the server', async () => {
		render(ImageSetting, props);

		await choose(new File(['<script>'], 'banner.svg', { type: 'image/svg+xml' }));

		expect(await screen.findByRole('alert')).toHaveTextContent('Choose a JPEG, PNG, WebP or AVIF');
		expect(requestsOf('PUT')).toHaveLength(0);
	});

	it('refuses an image larger than 5 MB, without calling the server', async () => {
		render(ImageSetting, props);
		const oversized = new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'big.png', {
			type: 'image/png'
		});

		await choose(oversized);

		expect(await screen.findByRole('alert')).toHaveTextContent('must not exceed 5 MB');
		expect(requestsOf('PUT')).toHaveLength(0);
	});

	it('shows the error of the server', async () => {
		render(ImageSetting, props);
		fetchStub.mockImplementationOnce(async () =>
			respond(400, { detail: 'Image must be a JPEG, PNG, WebP or AVIF file' })
		);

		await choose(new File(['not an image'], 'banner.png', { type: 'image/png' }));

		expect(await screen.findByRole('alert')).toHaveTextContent('must be a JPEG, PNG, WebP or AVIF');
	});
});
