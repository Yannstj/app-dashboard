import { render, screen, waitFor, within } from '@testing-library/svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { user } from '#lib/testing/open-menu.ts';
import Page from './+page.svelte';

const fetchStub = vi.fn();
const respond = (status: number, body?: unknown) =>
	new Response(body === undefined ? null : JSON.stringify(body), { status });

const pastTrip = {
	id: 't1',
	title: 'Lisbonne',
	imageUrl: '',
	startDate: '2024-05-08',
	endDate: '2024-05-12',
	tag: 'family'
};
const endsTodayTrip = {
	id: 't2',
	title: 'Berlin',
	imageUrl: '',
	startDate: '2024-06-10',
	endDate: '2024-06-15',
	tag: 'work'
};
const futureTrip = {
	id: 't3',
	title: 'Kyoto',
	imageUrl: '',
	startDate: '2024-09-01',
	endDate: '2024-09-10',
	tag: 'family'
};
const bucketItem = { id: 'b1', label: 'Islande', done: false };

function stubBackend(trips: unknown[] = [pastTrip, endsTodayTrip, futureTrip]) {
	fetchStub.mockImplementation(async (url: string, init?: RequestInit) => {
		const route = `${init?.method ?? 'GET'} ${new URL(url).pathname}`;
		if (route === 'GET /trips') return respond(200, trips);
		if (route === 'GET /bucket-list-items') return respond(200, [bucketItem]);
		if (route === 'GET /packing-items') return respond(200, []);
		return route === 'POST /trips' ? respond(201, { id: 't4' }) : respond(204);
	});
}

const requestsOf = (method: string) =>
	fetchStub.mock.calls.filter(([, init]) => init?.method === method);

const gallery = (title: string) => screen.getByRole('heading', { name: title }).closest('section')!;

beforeEach(() => {
	vi.stubGlobal('fetch', fetchStub);
	// Seule la date est figée : les promesses et les timers restent réels
	vi.useFakeTimers({ toFake: ['Date'] });
	vi.setSystemTime(new Date(2024, 5, 15, 12));
});
afterEach(() => {
	vi.useRealTimers();
	fetchStub.mockReset();
	vi.unstubAllGlobals();
});

describe('Travel Plans page', () => {
	it('separates upcoming trips from recaps by end date', async () => {
		stubBackend();
		render(Page);

		await screen.findByText('Kyoto');
		expect(within(gallery('Upcoming Trips')).getByText('Berlin')).toBeInTheDocument();
		expect(within(gallery('Upcoming Trips')).getByText('Kyoto')).toBeInTheDocument();
		expect(within(gallery('Upcoming Trips')).queryByText('Lisbonne')).not.toBeInTheDocument();
		expect(within(gallery('Trip Recaps')).getByText('Lisbonne')).toBeInTheDocument();
		expect(within(gallery('Trip Recaps')).queryByText('Berlin')).not.toBeInTheDocument();
	});

	it('shows the dates and tag of a trip', async () => {
		stubBackend();
		render(Page);

		const recaps = gallery('Trip Recaps');
		expect(await within(recaps).findByText('May 8, 2024 → May 12, 2024')).toBeInTheDocument();
		expect(within(recaps).getByText('Family')).toBeInTheDocument();
	});

	it('creates a trip', async () => {
		stubBackend([]);
		render(Page);

		await screen.findByRole('heading', { name: 'Upcoming Trips' });
		await user.click(within(gallery('Upcoming Trips')).getByRole('button', { name: 'New' }));
		await user.type(await screen.findByLabelText('Title'), 'Rome');
		await user.selectOptions(screen.getByLabelText('Tag'), 'work');
		await user.click(screen.getByRole('button', { name: 'Save' }));

		await waitFor(() => expect(requestsOf('POST')).toHaveLength(1));
		expect(JSON.parse(requestsOf('POST')[0][1].body)).toEqual({
			title: 'Rome',
			imageUrl: '',
			startDate: '2024-06-15',
			endDate: '2024-06-15',
			tag: 'work'
		});
	});

	it('checks an item of the bucket list', async () => {
		stubBackend();
		render(Page);

		await user.click(await screen.findByRole('checkbox', { name: 'Islande' }));

		await waitFor(() => expect(requestsOf('PUT')).toHaveLength(1));
		expect(requestsOf('PUT')[0][0]).toContain('/bucket-list-items/b1');
		expect(JSON.parse(requestsOf('PUT')[0][1].body)).toEqual({ label: 'Islande', done: true });
	});

	it('shows the API error', async () => {
		fetchStub.mockResolvedValue(respond(500));
		render(Page);

		expect((await screen.findAllByRole('alert'))[0]).toHaveTextContent('Error 500');
	});
});
