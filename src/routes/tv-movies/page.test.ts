import { render, screen, waitFor, within } from '@testing-library/svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { user } from '#lib/shared/testing/bits-ui.ts';
import Page from './+page.svelte';

const fetchStub = vi.fn();
const respond = (status: number, body?: unknown) =>
	new Response(body === undefined ? null : JSON.stringify(body), { status });

const media = (overrides: Record<string, unknown>) => ({
	id: 'm1',
	kind: 'tv',
	title: 'Title',
	posterUrl: '',
	genre: '',
	rating: 0,
	status: 'watchlist',
	watchedOn: null,
	review: '',
	...overrides
});

const catalogue = [
	media({ id: 'm1', title: 'Ted Lasso', genre: 'Comedy', rating: 7, status: 'watched' }),
	media({ id: 'm2', kind: 'movie', title: 'Barbie', status: 'watched' }),
	media({ id: 'm3', title: 'The Bear', status: 'watching' }),
	media({ id: 'm4', kind: 'movie', title: 'Dune', status: 'up_next' }),
	media({ id: 'm5', title: 'Severance', status: 'watchlist' }),
	media({ id: 'm6', kind: 'movie', title: 'Heat', status: 'watchlist' })
];

function stubBackend() {
	fetchStub.mockImplementation(async (url: string, init?: RequestInit) => {
		const route = `${init?.method ?? 'GET'} ${new URL(url).pathname}`;
		if (route === 'GET /media') return respond(200, catalogue);
		return route === 'POST /media' ? respond(201, { id: 'm7' }) : respond(204);
	});
}

const requestsOf = (method: string) =>
	fetchStub.mock.calls.filter(([, init]) => init?.method === method);

const sectionOf = (title: string) => screen.getByRole('heading', { name: title }).parentElement!;

beforeEach(() => {
	vi.stubGlobal('fetch', fetchStub);
	vi.useFakeTimers({ toFake: ['Date'] });
	vi.setSystemTime(new Date(2026, 11, 13));
});
afterEach(() => {
	vi.useRealTimers();
	fetchStub.mockReset();
	vi.unstubAllGlobals();
});

describe('TV/Movies page', () => {
	it('puts each title in the section of its status and type', async () => {
		stubBackend();
		render(Page);

		await screen.findByRole('button', { name: 'Edit Ted Lasso' });
		expect(within(sectionOf('TV Show Reviews')).getByText('Ted Lasso')).toBeInTheDocument();
		expect(within(sectionOf('Movie Reviews')).getByText('Barbie')).toBeInTheDocument();
		expect(within(sectionOf('Currently Watching:')).getByText('The Bear')).toBeInTheDocument();
		expect(within(sectionOf('Up Next:')).getByText('Dune')).toBeInTheDocument();
		expect(within(sectionOf('TV Watch List')).getByText('Severance')).toBeInTheDocument();
		expect(within(sectionOf('Movie Watch List')).getByText('Heat')).toBeInTheDocument();
		expect(within(sectionOf('TV Watch List')).queryByText('Heat')).not.toBeInTheDocument();
	});

	it('shows the star rating and genre of a review', async () => {
		stubBackend();
		render(Page);

		const card = await screen.findByRole('button', { name: 'Edit Ted Lasso' });
		expect(card).toHaveTextContent('★★★½');
		expect(card).toHaveTextContent('Comedy');
	});

	it('marks a checked title as “watched” with today’s date', async () => {
		stubBackend();
		render(Page);

		await user.click(await screen.findByRole('checkbox', { name: 'Severance' }));

		await waitFor(() => expect(requestsOf('PUT')).toHaveLength(1));
		expect(requestsOf('PUT')[0][0]).toContain('/media/m5');
		expect(JSON.parse(requestsOf('PUT')[0][1].body)).toEqual({
			title: 'Severance',
			posterUrl: '',
			genre: '',
			rating: 0,
			review: '',
			status: 'watched',
			watchedOn: '2026-12-13'
		});
	});

	it('adds a movie to watch from the Movie Watch List', async () => {
		stubBackend();
		render(Page);

		await screen.findByRole('button', { name: 'Edit Heat' });
		await user.click(
			within(sectionOf('Movie Watch List')).getByRole('button', { name: 'New Movie' })
		);
		await user.type(await screen.findByLabelText('Title'), 'Alien');
		await user.click(screen.getByRole('button', { name: 'Save' }));

		await waitFor(() =>
			expect(JSON.parse(requestsOf('POST')[0][1].body)).toMatchObject({
				kind: 'movie',
				title: 'Alien',
				status: 'watchlist',
				rating: 0,
				watchedOn: null
			})
		);
	});

	it('moves a title to “Currently Watching” by changing its status', async () => {
		stubBackend();
		render(Page);

		await user.click(await screen.findByRole('button', { name: 'Edit Dune' }));
		await user.selectOptions(await screen.findByLabelText('Status'), 'watching');
		await user.click(screen.getByRole('button', { name: 'Save' }));

		await waitFor(() => expect(requestsOf('PUT')).toHaveLength(1));
		expect(requestsOf('PUT')[0][0]).toContain('/media/m4');
		expect(JSON.parse(requestsOf('PUT')[0][1].body)).toMatchObject({ status: 'watching' });
	});

	it('deletes a title after confirmation', async () => {
		stubBackend();
		render(Page);

		await user.click(await screen.findByRole('button', { name: 'Edit Heat' }));
		await user.click(await screen.findByRole('button', { name: 'Delete' }));
		await user.click(await screen.findByRole('button', { name: 'Delete' }));

		await waitFor(() => expect(requestsOf('DELETE')).toHaveLength(1));
		expect(requestsOf('DELETE')[0][0]).toContain('/media/m6');
		await waitFor(() =>
			expect(screen.queryByRole('button', { name: 'Edit Heat' })).not.toBeInTheDocument()
		);
	});
});
