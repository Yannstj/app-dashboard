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

describe('page Journal', () => {
	it('liste les pages, avec un titre par défaut pour celles sans titre', async () => {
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
		expect(screen.getByRole('link', { name: 'Nouvelle page' })).toHaveAttribute(
			'href',
			'/journal/b'
		);
	});

	it('affiche l’erreur du backend quand la liste ne charge pas', async () => {
		fetchStub.mockResolvedValue(respond(500, { detail: 'Panne' }));
		render(Page);

		expect(await screen.findByRole('alert')).toHaveTextContent('Panne');
	});
});
