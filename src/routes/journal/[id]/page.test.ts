import { render, screen, waitFor, within } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { user } from '#lib/testing/open-menu.ts';
import Page from './+page.svelte';

const navigation = vi.hoisted(() => ({ goto: vi.fn() }));
vi.mock('$app/navigation', () => navigation);
vi.mock('$app/state', () => ({ page: { params: { id: 'e1' } } }));

const fetchStub = vi.fn();
const respond = (status: number, body?: unknown) =>
	new Response(body === undefined ? null : JSON.stringify(body), { status });

const entry = {
	id: 'e1',
	title: 'Dimanche',
	content: 'Calme',
	createdAt: '2026-12-13T10:00:00Z',
	updatedAt: '2026-12-13T10:00:00Z'
};

function stubBackend(overrides: Record<string, () => Response> = {}) {
	fetchStub.mockImplementation(async (url: string, init?: RequestInit) => {
		const route = `${init?.method ?? 'GET'} ${new URL(url).pathname}`;
		const handlers: Record<string, () => Response> = {
			'GET /journal-entries/e1': () => respond(200, entry),
			...overrides
		};
		return (handlers[route] ?? (() => respond(204)))();
	});
}

const requestsOf = (method: string) =>
	fetchStub.mock.calls.filter(([, init]) => init?.method === method);

beforeEach(() => {
	vi.stubGlobal('fetch', fetchStub);
	vi.useFakeTimers({ shouldAdvanceTime: true });
});
afterEach(() => {
	vi.useRealTimers();
	fetchStub.mockReset();
	navigation.goto.mockReset();
	vi.unstubAllGlobals();
});

describe('page d’une entrée du journal', () => {
	it('affiche le titre et le texte de la page', async () => {
		stubBackend();
		render(Page);

		expect(await screen.findByLabelText('Titre de la page')).toHaveValue('Dimanche');
		expect(screen.getByLabelText('Texte de la page')).toHaveValue('Calme');
	});

	it('enregistre automatiquement 1 s après la dernière frappe', async () => {
		stubBackend();
		const typist = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
		render(Page);

		await typist.type(await screen.findByLabelText('Texte de la page'), ' et lecture');
		expect(requestsOf('PUT')).toHaveLength(0);

		await vi.advanceTimersByTimeAsync(1000);

		await waitFor(() =>
			expect(JSON.parse(requestsOf('PUT')[0][1].body)).toEqual({
				title: 'Dimanche',
				content: 'Calme et lecture'
			})
		);
		expect(await screen.findByText('Sauvegardé')).toBeInTheDocument();
	});

	it('n’enregistre rien quand la page n’a pas changé', async () => {
		stubBackend();
		const typist = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
		render(Page);

		await typist.click(await screen.findByLabelText('Texte de la page'));
		await typist.tab();
		await vi.advanceTimersByTimeAsync(2000);

		expect(requestsOf('PUT')).toHaveLength(0);
	});

	it('supprime la page après confirmation puis revient au journal', async () => {
		stubBackend();
		render(Page);
		await screen.findByLabelText('Titre de la page');

		await user.click(screen.getByRole('button', { name: 'Supprimer la page' }));
		const dialog = await screen.findByRole('alertdialog');
		expect(requestsOf('DELETE')).toHaveLength(0);
		await user.click(within(dialog).getByRole('button', { name: 'Supprimer' }));

		await waitFor(() =>
			expect(requestsOf('DELETE')[0][0]).toBe('http://api.test/journal-entries/e1')
		);
		await waitFor(() => expect(navigation.goto).toHaveBeenCalledWith('/journal'));
	});

	it('affiche l’erreur du backend quand la page est introuvable', async () => {
		stubBackend({
			'GET /journal-entries/e1': () => respond(404, { detail: 'Journal entry not found' })
		});
		render(Page);

		expect(await screen.findByRole('alert')).toHaveTextContent('Journal entry not found');
	});
});
