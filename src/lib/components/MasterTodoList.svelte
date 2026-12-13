<script lang="ts">
	import { onMount } from 'svelte';
	import {
		createMasterTodo,
		deleteMasterTodo,
		fetchMasterTodos,
		updateMasterTodo
	} from '#lib/api.ts';
	import type { MasterTodo } from '#lib/types.ts';
	import TaskList from './TaskList.svelte';

	let todos = $state<MasterTodo[]>([]);
	let error = $state<string | null>(null);

	const messageOf = (cause: unknown) => (cause instanceof Error ? cause.message : String(cause));

	async function run(action: () => Promise<void>) {
		try {
			await action();
			error = null;
		} catch (cause) {
			error = messageOf(cause);
		}
	}

	onMount(() =>
		run(async () => {
			todos = await fetchMasterTodos();
		})
	);

	const add = () =>
		run(async () => {
			const { id } = await createMasterTodo('');
			todos.push({ id, label: '', done: false });
		});

	async function toggle(todo: MasterTodo, done: boolean) {
		todo.done = done;
		await run(async () => {
			try {
				await updateMasterTodo(todo.id, todo.label, done);
			} catch (cause) {
				todo.done = !done;
				throw cause;
			}
		});
	}

	const rename = (todo: MasterTodo, label: string) => {
		if (label === todo.label) return;
		return run(async () => {
			await updateMasterTodo(todo.id, label, todo.done);
			todo.label = label;
		});
	};

	const remove = (todo: MasterTodo) =>
		run(async () => {
			await deleteMasterTodo(todo.id);
			todos = todos.filter((candidate) => candidate.id !== todo.id);
		});
</script>

<section>
	<h2 class="mb-4 rounded bg-slate-100 px-2 py-1 text-3xl font-bold">Master To Do List :</h2>
	<TaskList tasks={todos} onadd={add} ontoggle={toggle} onrename={rename} onremove={remove} />
	{#if error}
		<p role="alert" class="mt-2 text-xs text-red-700">{error}</p>
	{/if}
</section>
