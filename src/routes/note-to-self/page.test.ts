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

describe('Note to Self page', () => {
	it('shows the saved note', async () => {
		stubBackend();
		render(Page);

		expect(await screen.findByLabelText('Note to self')).toHaveValue('Pour ma famille');
	});

	it('saves automatically 1 s after the last keystroke', async () => {
		stubBackend();
		const typist = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
		render(Page);

		await typist.type(await screen.findByLabelText('Note to self'), ' et moi');
		expect(savedBodies()).toHaveLength(0);

		await vi.advanceTimersByTimeAsync(1000);

		await waitFor(() => expect(savedBodies()).toEqual([{ content: 'Pour ma famille et moi' }]));
		expect(await screen.findByText('Saved')).toBeInTheDocument();
	});

	it('saves nothing when the note has not changed', async () => {
		stubBackend();
		const typist = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
		render(Page);

		await typist.click(await screen.findByLabelText('Note to self'));
		await typist.tab();
		await vi.advanceTimersByTimeAsync(2000);

		expect(savedBodies()).toHaveLength(0);
	});

	it('saves pending changes when leaving the page', async () => {
		stubBackend();
		const typist = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
		const { unmount } = render(Page);

		await typist.type(await screen.findByLabelText('Note to self'), ' vite');
		unmount();

		await waitFor(() => expect(savedBodies()).toEqual([{ content: 'Pour ma famille vite' }]));
	});

	it('retries on blur after a save failure', async () => {
		stubBackend();
		const typist = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
		render(Page);
		const note = await screen.findByLabelText('Note to self');

		fetchStub.mockImplementation(async (_url: string, init?: RequestInit) =>
			init?.method === 'PUT' ? respond(500, { detail: 'Base indisponible' }) : respond(200, {})
		);
		await typist.type(note, '!');
		await vi.advanceTimersByTimeAsync(1000);
		expect(await screen.findByText('Save failed')).toBeInTheDocument();

		stubBackend();
		await typist.tab();

		await waitFor(() => expect(savedBodies().at(-1)).toEqual({ content: 'Pour ma famille!' }));
		expect(await screen.findByText('Saved')).toBeInTheDocument();
	});

	it('shows the error when loading fails, without offering to write', async () => {
		fetchStub.mockResolvedValue(respond(500, { detail: 'Base indisponible' }));
		render(Page);

		expect(await screen.findByRole('alert')).toHaveTextContent('Base indisponible');
		expect(screen.queryByLabelText('Note to self')).not.toBeInTheDocument();
	});
});
