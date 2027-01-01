import { fireEvent, render, screen } from '@testing-library/svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { user } from '#lib/shared/testing/bits-ui.ts';
import MasterTodoList from '#lib/planner/MasterTodoList.svelte';

const fetchStub = vi.fn();
const respond = (status: number, body?: unknown) =>
	new Response(body === undefined ? null : JSON.stringify(body), { status });

const todos = [
	{ id: 'a', label: 'First', done: false },
	{ id: 'b', label: 'Second', done: false }
];

const orderRequest = () =>
	fetchStub.mock.calls.find(([url]) => String(url).endsWith('/master-todos/order'))?.[1];

beforeEach(() => {
	vi.stubGlobal('fetch', fetchStub);
	fetchStub.mockImplementation(async (url: string, init?: RequestInit) => {
		if (init?.method === 'POST') return respond(201, { id: 'c' });
		if (init?.method === 'PUT') return respond(204);
		return respond(200, structuredClone(todos));
	});
});
afterEach(() => {
	fetchStub.mockReset();
	vi.unstubAllGlobals();
});

describe('MasterTodoList order', () => {
	it('saves the new order after a drag and drop', async () => {
		render(MasterTodoList);

		const first = (await screen.findByDisplayValue('First')).closest('li')!;
		const second = screen.getByDisplayValue('Second').closest('li')!;
		await fireEvent.dragStart(first.querySelector('[draggable]')!);
		await fireEvent.dragOver(second);
		await fireEvent.drop(second);

		expect(JSON.parse(orderRequest().body)).toEqual({ ids: ['b', 'a'] });
	});

	it('moves a task down with Alt+Down', async () => {
		render(MasterTodoList);

		await user.type(await screen.findByDisplayValue('First'), '{Alt>}{ArrowDown}{/Alt}');

		expect(JSON.parse(orderRequest().body)).toEqual({ ids: ['b', 'a'] });
	});

	it('adds the next task right under the one where Enter is pressed', async () => {
		render(MasterTodoList);

		const first = await screen.findByDisplayValue('First');
		await user.type(first, '{Enter}');

		expect(JSON.parse(orderRequest().body)).toEqual({ ids: ['a', 'c', 'b'] });
	});
});
