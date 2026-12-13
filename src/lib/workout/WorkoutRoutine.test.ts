import { render, screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import WorkoutRoutine from '#lib/workout/WorkoutRoutine.svelte';

const fetchStub = vi.fn();
const respond = (status: number, body?: unknown) =>
	new Response(body === undefined ? null : JSON.stringify(body), { status });

const week = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map(
	(day) => ({ day, emoji: day === 'monday' ? '💪' : '', text: day === 'monday' ? 'Pompes' : '' })
);

const requestsOf = (method: string) =>
	fetchStub.mock.calls.filter(([, init]) => init?.method === method);

beforeEach(() => vi.stubGlobal('fetch', fetchStub));
afterEach(() => {
	fetchStub.mockReset();
	vi.unstubAllGlobals();
});

describe('WorkoutRoutine', () => {
	it('shows the seven days with their plan', async () => {
		fetchStub.mockResolvedValue(respond(200, week));
		render(WorkoutRoutine);

		expect(await screen.findByLabelText('Monday plan')).toHaveValue('Pompes');
		expect(screen.getByLabelText('Monday emoji')).toHaveValue('💪');
		expect(
			screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)
		).toEqual(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']);
	});

	it('saves a day’s plan when leaving the field', async () => {
		fetchStub.mockImplementation(async (_url: string, init?: RequestInit) =>
			init?.method === 'PUT' ? respond(204) : respond(200, week)
		);
		const user = userEvent.setup();
		render(WorkoutRoutine);

		const tuesday = await screen.findByLabelText('Tuesday plan');
		await user.type(tuesday, 'Course 5 km');
		await user.tab();

		await waitFor(() => expect(requestsOf('PUT')).toHaveLength(1));
		expect(requestsOf('PUT')[0][0]).toContain('/workout-routine/tuesday');
		expect(JSON.parse(requestsOf('PUT')[0][1].body)).toEqual({ emoji: '', text: 'Course 5 km' });
	});

	it('restores the old text and shows the error when saving fails', async () => {
		fetchStub.mockImplementation(async (_url: string, init?: RequestInit) =>
			init?.method === 'PUT' ? respond(400, { detail: 'Text trop long' }) : respond(200, week)
		);
		const user = userEvent.setup();
		render(WorkoutRoutine);

		const monday = await screen.findByLabelText('Monday plan');
		await user.clear(monday);
		await user.type(monday, 'Tractions');
		await user.tab();

		expect(await screen.findByRole('alert')).toHaveTextContent('Text trop long');
		expect(monday).toHaveValue('Pompes');
	});
});
