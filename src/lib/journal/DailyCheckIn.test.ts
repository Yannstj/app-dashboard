import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { shiftDay, todayIso } from '#lib/shared/dates.ts';
import DailyCheckIn from '#lib/journal/DailyCheckIn.svelte';

const fetchStub = vi.fn();
// advanceTimers: user-event waits on internal delays that fake timers would otherwise block
const user = userEvent.setup({ advanceTimers: (ms) => vi.advanceTimersByTime(ms) });
const respond = (status: number, body?: unknown) =>
	new Response(body === undefined ? null : JSON.stringify(body), { status });

const emptyCheckIn = {
	gratitude: '',
	affirmation: '',
	breakfast: '',
	lunch: '',
	dinner: '',
	snacks: ''
};

const saveCalls = () =>
	fetchStub.mock.calls.filter(([, init]) => (init as RequestInit | undefined)?.method === 'PUT');

function stubBackend(saveStatus = 204) {
	fetchStub.mockImplementation(async (url: string, init?: RequestInit) => {
		const { pathname } = new URL(url);
		if (init?.method === 'PUT') return respond(saveStatus);
		if (pathname.startsWith('/check-ins/')) return respond(200, emptyCheckIn);
		return respond(200, []);
	});
}

beforeEach(() => {
	vi.useFakeTimers({ shouldAdvanceTime: true });
	vi.stubGlobal('fetch', fetchStub);
});
afterEach(() => {
	vi.useRealTimers();
	fetchStub.mockReset();
	vi.unstubAllGlobals();
});

describe('check-in day navigation', () => {
	it('opens the previous day and goes back to today', async () => {
		stubBackend();
		render(DailyCheckIn);
		await screen.findByLabelText('Breakfast');

		await user.click(screen.getByRole('button', { name: 'Previous day' }));

		expect(await screen.findByLabelText('Breakfast')).toBeInTheDocument();
		const loadedDays = fetchStub.mock.calls
			.map(([url]) => new URL(url).pathname)
			.filter((path) => path.startsWith('/check-ins/'));
		expect(loadedDays).toEqual([
			`/check-ins/${todayIso()}`,
			`/check-ins/${shiftDay(todayIso(), -1)}`
		]);
		expect(screen.getByRole('button', { name: 'Next day' })).toBeEnabled();

		await user.click(screen.getByRole('button', { name: 'Next day' }));
		expect(await screen.findByText('Today')).toBeInTheDocument();
		expect(screen.getByRole('button', { name: 'Next day' })).toBeDisabled();
	});

	it('saves what was typed on a day before leaving it', async () => {
		stubBackend();
		render(DailyCheckIn);

		await user.type(await screen.findByLabelText('Lunch'), 'Salade');
		await user.click(screen.getByRole('button', { name: 'Previous day' }));
		await screen.findByLabelText('Lunch');

		expect(saveCalls()).toHaveLength(1);
		expect(saveCalls()[0][0]).toBe(`http://api.test/check-ins/${todayIso()}`);
	});
});

describe('check-in autosave', () => {
	it('saves nothing while nothing has changed', async () => {
		stubBackend();
		render(DailyCheckIn);
		await screen.findByLabelText('Breakfast');

		await vi.advanceTimersByTimeAsync(3000);

		expect(saveCalls()).toHaveLength(0);
	});

	it('saves once after a typing pause', async () => {
		stubBackend();
		render(DailyCheckIn);

		await user.type(await screen.findByLabelText('Breakfast'), 'Porridge');
		expect(saveCalls()).toHaveLength(0);
		await vi.advanceTimersByTimeAsync(1000);

		expect(saveCalls()).toHaveLength(1);
		const [url, init] = saveCalls()[0];
		expect(url).toBe(`http://api.test/check-ins/${todayIso()}`);
		expect(JSON.parse(init.body)).toEqual({ ...emptyCheckIn, breakfast: 'Porridge' });
		expect(await screen.findByText(/Saved/)).toBeInTheDocument();
	});

	it('saves immediately when the field loses focus', async () => {
		stubBackend();
		render(DailyCheckIn);

		await user.type(await screen.findByLabelText('Lunch'), 'Salade');
		await user.tab();

		expect(saveCalls()).toHaveLength(1);
	});

	it('reports the save error', async () => {
		stubBackend(500);
		render(DailyCheckIn);

		await user.type(await screen.findByLabelText('Dinner'), 'Pâtes');
		await vi.advanceTimersByTimeAsync(1000);

		expect(await screen.findByText('Save failed')).toBeInTheDocument();
	});
});
