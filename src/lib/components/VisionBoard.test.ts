import { render, screen, waitFor } from '@testing-library/svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { user } from '#lib/testing/open-menu.ts';
import VisionBoard from './VisionBoard.svelte';

const fetchStub = vi.fn();
const respond = (status: number, body?: unknown) =>
	new Response(body === undefined ? null : JSON.stringify(body), { status });

const requestsOf = (method: string) =>
	fetchStub.mock.calls.filter(([, init]) => init?.method === method);

beforeEach(() => vi.stubGlobal('fetch', fetchStub));
afterEach(() => {
	fetchStub.mockReset();
	vi.unstubAllGlobals();
});

describe('VisionBoard', () => {
	it('ajoute une image par son adresse puis recharge la liste', async () => {
		let images: unknown[] = [];
		fetchStub.mockImplementation(async (_url: string, init?: RequestInit) => {
			if (init?.method === 'POST') {
				images = [{ id: 'i1', imageUrl: 'https://exemple.fr/a.jpg' }];
				return respond(201, { id: 'i1' });
			}
			return respond(200, images);
		});
		const { container } = render(VisionBoard);

		await user.type(
			await screen.findByLabelText('Adresse de l’image à ajouter'),
			'https://exemple.fr/a.jpg'
		);
		await user.click(screen.getByRole('button', { name: 'Ajouter' }));

		await waitFor(() =>
			expect(container.querySelector('img')).toHaveAttribute('src', 'https://exemple.fr/a.jpg')
		);
		expect(JSON.parse(requestsOf('POST')[0][1].body)).toEqual({
			imageUrl: 'https://exemple.fr/a.jpg'
		});
	});

	it('retire une image', async () => {
		fetchStub.mockImplementation(async (_url: string, init?: RequestInit) =>
			init?.method === 'DELETE'
				? respond(204)
				: respond(200, [{ id: 'i1', imageUrl: 'https://exemple.fr/a.jpg' }])
		);
		const { container } = render(VisionBoard);

		await user.click(await screen.findByRole('button', { name: 'Retirer l’image' }));

		await waitFor(() => expect(container.querySelector('img')).not.toBeInTheDocument());
		expect(requestsOf('DELETE')[0][0]).toContain('/vision-board-images/i1');
	});

	it('affiche l’erreur du serveur quand l’ajout est refusé', async () => {
		fetchStub.mockImplementation(async (_url: string, init?: RequestInit) =>
			init?.method === 'POST'
				? respond(400, { detail: 'Image URL must start with http:// or https://' })
				: respond(200, [])
		);
		render(VisionBoard);

		await user.type(await screen.findByLabelText('Adresse de l’image à ajouter'), 'https://x.fr/a');
		await user.click(screen.getByRole('button', { name: 'Ajouter' }));

		expect(await screen.findByRole('alert')).toHaveTextContent('Image URL must start with');
	});
});
