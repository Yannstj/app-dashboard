import { render, screen } from '@testing-library/svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Page from './+page.svelte';

const fetchStub = vi.fn();
const respond = (status: number, body?: unknown) =>
	new Response(body === undefined ? null : JSON.stringify(body), { status });

beforeEach(() => vi.stubGlobal('fetch', fetchStub));
afterEach(() => {
	fetchStub.mockReset();
	vi.unstubAllGlobals();
});

describe('Journal page', () => {
	it('lists pages, with a default title for untitled ones', async () => {
		fetchStub.mockResolvedValue(
			respond(200, [
				{ id: 'a', title: 'Dimanche calme', createdAt: '2026-12-13T10:00:00Z', updatedAt: '' },
				{ id: 'b', title: '', createdAt: '2026-12-12T10:00:00Z', updatedAt: '' }
			])
		);
		render(Page);

		expect(await screen.findByRole('link', { name: 'Dimanche calme' })).toHaveAttribute(
			'href',
			'/journal/a'
		);
		expect(screen.getByRole('link', { name: 'New page' })).toHaveAttribute('href', '/journal/b');
	});

	it('shows the backend error when the list fails to load', async () => {
		fetchStub.mockResolvedValue(respond(500, { detail: 'Panne' }));
		render(Page);

		expect(await screen.findByRole('alert')).toHaveTextContent('Panne');
	});
});
