<script lang="ts">
	import { createRunner } from '#lib/shared/errors.svelte.ts';
	import { onMount } from 'svelte';
	import {
		createMasterTodo,
		deleteMasterTodo,
		fetchMasterTodos,
		reorderMasterTodos,
		updateMasterTodo
	} from '#lib/planner/api.ts';
	import type { MasterTodo } from '#lib/shared/types.ts';
	import TaskList from '#lib/shared/TaskList.svelte';

	let todos = $state<MasterTodo[]>([]);

	const runner = createRunner();
	const run = runner.run;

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
		const wasDone = todo.done;
		todo.done = done;
		await run(async () => {
			try {
				await updateMasterTodo(todo.id, todo.label, done);
			} catch (cause) {
				todo.done = wasDone;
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

	const reorder = (ordered: MasterTodo[]) =>
		run(async () => {
			const previous = todos;
			todos = ordered;
			try {
				await reorderMasterTodos(ordered.map((todo) => todo.id));
			} catch (cause) {
				todos = previous;
				throw cause;
			}
		});

	const remove = (todo: MasterTodo) =>
		run(async () => {
			await deleteMasterTodo(todo.id);
			todos = todos.filter((candidate) => candidate.id !== todo.id);
		});
</script>

<section>
	<h2 class="mb-4 rounded bg-slate-100 px-2 py-1 text-3xl font-bold">Master To Do List :</h2>
	<TaskList
		tasks={todos}
		onadd={add}
		ontoggle={toggle}
		onrename={rename}
		onremove={remove}
		onreorder={reorder}
	/>
	{#if runner.error}
		<p role="alert" class="mt-2 text-xs text-red-700">{runner.error}</p>
	{/if}
</section>
