import { render, screen, waitFor, within } from '@testing-library/svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { user } from '#lib/shared/testing/bits-ui.ts';
import ReadingLists from '#lib/media/ReadingLists.svelte';

const fetchStub = vi.fn();
const respond = (status: number, body?: unknown) =>
	new Response(body === undefined ? null : JSON.stringify(body), { status });

const items = [
	{ id: 'i1', list: 'current', emoji: '📖', text: 'Orgueil et Préjugés' },
	{ id: 'i2', list: 'up_next', emoji: '🐉', text: 'Fourth Wing' }
];

function stubBackend() {
	fetchStub.mockImplementation(async (_url: string, init?: RequestInit) => {
		if (init?.method === 'POST') return respond(201, { id: 'i3' });
		return init?.method ? respond(204) : respond(200, items);
	});
}

const requestsOf = (method: string) =>
	fetchStub.mock.calls.filter(([, init]) => init?.method === method);

const sectionOf = (title: string) => screen.getByRole('heading', { name: title }).parentElement!;

beforeEach(() => vi.stubGlobal('fetch', fetchStub));
afterEach(() => {
	fetchStub.mockReset();
	vi.unstubAllGlobals();
});

describe('ReadingLists', () => {
	it('puts rows in Current Reads or Up Next according to their list', async () => {
		stubBackend();
		render(ReadingLists);

		await screen.findByDisplayValue('Fourth Wing');
		expect(
			within(sectionOf('Current Reads:')).getByDisplayValue('Orgueil et Préjugés')
		).toBeVisible();
		expect(within(sectionOf('Up Next:')).getByDisplayValue('Fourth Wing')).toBeVisible();
		expect(within(sectionOf('Up Next:')).queryByDisplayValue('Orgueil et Préjugés')).toBeNull();
	});

	it('adds an empty row to the chosen list', async () => {
		stubBackend();
		render(ReadingLists);

		await screen.findByDisplayValue('Fourth Wing');
		await user.click(within(sectionOf('Up Next:')).getByRole('button', { name: 'New Book' }));

		await waitFor(() =>
			expect(within(sectionOf('Up Next:')).getAllByLabelText('Emoji')).toHaveLength(2)
		);
		expect(JSON.parse(requestsOf('POST')[0][1].body)).toEqual({
			list: 'up_next',
			emoji: '📖',
			text: ''
		});
	});

	it('removes a row', async () => {
		stubBackend();
		render(ReadingLists);

		const card = (await screen.findByDisplayValue('Fourth Wing')).closest('div')!;
		await user.click(within(card).getByRole('button', { name: 'Delete highlight' }));

		await waitFor(() => expect(screen.queryByDisplayValue('Fourth Wing')).not.toBeInTheDocument());
		expect(requestsOf('DELETE')[0][0]).toContain('/reading-list-items/i2');
	});
});
