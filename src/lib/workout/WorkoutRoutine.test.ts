import { render, screen } from '@testing-library/svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { user } from '#lib/shared/testing/bits-ui.ts';
import WorkoutRoutine from '#lib/workout/WorkoutRoutine.svelte';

const fetchStub = vi.fn();
const respond = (status: number, body?: unknown) =>
	new Response(body === undefined ? null : JSON.stringify(body), { status });

const days = [
	{ day: 'monday', emoji: '💪', text: 'Push-ups' },
	{ day: 'tuesday', emoji: '', text: '' }
];

beforeEach(() => {
	vi.stubGlobal('fetch', fetchStub);
	fetchStub.mockImplementation(async (_url: string, init?: RequestInit) =>
		init?.method === 'PUT' ? respond(204) : respond(200, structuredClone(days))
	);
});
afterEach(() => {
	fetchStub.mockReset();
	vi.unstubAllGlobals();
});

describe('WorkoutRoutine', () => {
	it('shows Rest as a placeholder on an empty day, and offers a reset only on a filled one', async () => {
		render(WorkoutRoutine);

		expect(await screen.findByRole('button', { name: 'Reset Monday' })).toBeInTheDocument();
		expect(screen.queryByRole('button', { name: 'Reset Tuesday' })).not.toBeInTheDocument();
		const tuesday = screen.getByLabelText('Tuesday plan');
		expect(tuesday).toHaveValue('');
		expect(tuesday).toHaveAttribute('placeholder', 'Rest');
	});

	it('empties a day on reset and saves it', async () => {
		render(WorkoutRoutine);

		await user.click(await screen.findByRole('button', { name: 'Reset Monday' }));

		const [url, init] = fetchStub.mock.calls.find(([, call]) => call?.method === 'PUT')!;
		expect(url).toContain('/workout-routine/monday');
		expect(JSON.parse(init.body)).toEqual({ emoji: '', text: '' });
		expect(screen.getByLabelText('Monday plan')).toHaveValue('');
		expect(screen.queryByRole('button', { name: 'Reset Monday' })).not.toBeInTheDocument();
	});
});
