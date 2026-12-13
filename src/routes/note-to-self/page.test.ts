import { render, screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Page from './+page.svelte';

const fetchStub = vi.fn();
const respond = (status: number, body?: unknown) =>
	new Response(body === undefined ? null : JSON.stringify(body), { status });

function stubBackend(content = 'Pour ma famille') {
	fetchStub.mockImplementation(async (_url: string, init?: RequestInit) =>
		init?.method === 'PUT' ? respond(204) : respond(200, { content })
	);
}

const savedBodies = () =>
	fetchStub.mock.calls
		.filter(([, init]) => init?.method === 'PUT')
		.map(([, init]) => JSON.parse(init.body));

beforeEach(() => {
	vi.stubGlobal('fetch', fetchStub);
	vi.useFakeTimers({ shouldAdvanceTime: true });
});
afterEach(() => {
	vi.useRealTimers();
	fetchStub.mockReset();
	vi.unstubAllGlobals();
});

describe('page Note to Self', () => {
	it('affiche la note enregistrée', async () => {
		stubBackend();
		render(Page);

		expect(await screen.findByLabelText('Note to self')).toHaveValue('Pour ma famille');
	});

	it('enregistre automatiquement 1 s après la dernière frappe', async () => {
		stubBackend();
		const typist = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
		render(Page);

		await typist.type(await screen.findByLabelText('Note to self'), ' et moi');
		expect(savedBodies()).toHaveLength(0);

		await vi.advanceTimersByTimeAsync(1000);

		await waitFor(() => expect(savedBodies()).toEqual([{ content: 'Pour ma famille et moi' }]));
		expect(await screen.findByText('Sauvegardé')).toBeInTheDocument();
	});

	it('n’enregistre rien quand la note n’a pas changé', async () => {
		stubBackend();
		const typist = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
		render(Page);

		await typist.click(await screen.findByLabelText('Note to self'));
		await typist.tab();
		await vi.advanceTimersByTimeAsync(2000);

		expect(savedBodies()).toHaveLength(0);
	});

	it('enregistre ce qui est en attente quand on quitte la page', async () => {
		stubBackend();
		const typist = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
		const { unmount } = render(Page);

		await typist.type(await screen.findByLabelText('Note to self'), ' vite');
		unmount();

		await waitFor(() => expect(savedBodies()).toEqual([{ content: 'Pour ma famille vite' }]));
	});

	it('réessaie au blur après un échec de sauvegarde', async () => {
		stubBackend();
		const typist = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
		render(Page);
		const note = await screen.findByLabelText('Note to self');

		fetchStub.mockImplementation(async (_url: string, init?: RequestInit) =>
			init?.method === 'PUT' ? respond(500, { detail: 'Base indisponible' }) : respond(200, {})
		);
		await typist.type(note, '!');
		await vi.advanceTimersByTimeAsync(1000);
		expect(await screen.findByText('Erreur de sauvegarde')).toBeInTheDocument();

		stubBackend();
		await typist.tab();

		await waitFor(() => expect(savedBodies().at(-1)).toEqual({ content: 'Pour ma famille!' }));
		expect(await screen.findByText('Sauvegardé')).toBeInTheDocument();
	});

	it('affiche l’erreur quand le chargement échoue, sans proposer d’écrire', async () => {
		fetchStub.mockResolvedValue(respond(500, { detail: 'Base indisponible' }));
		render(Page);

		expect(await screen.findByRole('alert')).toHaveTextContent('Base indisponible');
		expect(screen.queryByLabelText('Note to self')).not.toBeInTheDocument();
	});
});
