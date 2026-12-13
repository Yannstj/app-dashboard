import { render, screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import WorkoutRoutine from './WorkoutRoutine.svelte';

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
	it('affiche les sept jours avec leur programme', async () => {
		fetchStub.mockResolvedValue(respond(200, week));
		render(WorkoutRoutine);

		expect(await screen.findByLabelText('Programme du Monday')).toHaveValue('Pompes');
		expect(screen.getByLabelText('Emoji du Monday')).toHaveValue('💪');
		expect(
			screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)
		).toEqual(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']);
	});

	it('enregistre le programme d’un jour quand on quitte le champ', async () => {
		fetchStub.mockImplementation(async (_url: string, init?: RequestInit) =>
			init?.method === 'PUT' ? respond(204) : respond(200, week)
		);
		const user = userEvent.setup();
		render(WorkoutRoutine);

		const tuesday = await screen.findByLabelText('Programme du Tuesday');
		await user.type(tuesday, 'Course 5 km');
		await user.tab();

		await waitFor(() => expect(requestsOf('PUT')).toHaveLength(1));
		expect(requestsOf('PUT')[0][0]).toContain('/workout-routine/tuesday');
		expect(JSON.parse(requestsOf('PUT')[0][1].body)).toEqual({ emoji: '', text: 'Course 5 km' });
	});

	it('remet l’ancien texte et affiche l’erreur quand l’enregistrement échoue', async () => {
		fetchStub.mockImplementation(async (_url: string, init?: RequestInit) =>
			init?.method === 'PUT' ? respond(400, { detail: 'Text trop long' }) : respond(200, week)
		);
		const user = userEvent.setup();
		render(WorkoutRoutine);

		const monday = await screen.findByLabelText('Programme du Monday');
		await user.clear(monday);
		await user.type(monday, 'Tractions');
		await user.tab();

		expect(await screen.findByRole('alert')).toHaveTextContent('Text trop long');
		expect(monday).toHaveValue('Pompes');
	});
});
