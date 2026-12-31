<script lang="ts" generics="T extends MasterTodo">
	import { tick } from 'svelte';
	import PlusIcon from 'phosphor-svelte/lib/PlusIcon';
	import TrashIcon from 'phosphor-svelte/lib/TrashIcon';
	import type { MasterTodo } from '#lib/shared/types.ts';
	import HabitCheckbox from '#lib/shared/HabitCheckbox.svelte';

	type Props = {
		tasks: T[];
		onadd: () => void | Promise<void>;
		ontoggle: (task: T, done: boolean) => void;
		onrename: (task: T, label: string) => void;
		onremove: (task: T) => void;
		addLabel?: string;
	};

	let { tasks, onadd, ontoggle, onrename, onremove, addLabel = 'Add Task' }: Props = $props();

	let list: HTMLUListElement;

	// Undo history lives in memory, per list. A recreated task gets a new id, so older
	// actions on the deleted one are skipped (they no longer find it in the list).
	type Action = { undo: () => unknown; redo: () => unknown };
	let past: Action[] = [];
	let future: Action[] = [];
	let editing = false;

	function record(action: Action) {
		past.push(action);
		future = [];
	}

	const isListed = (task: T) => tasks.includes(task);

	async function create(label: string, done: boolean) {
		await onadd();
		const task = tasks[tasks.length - 1];
		if (label) onrename(task, label);
		if (done) ontoggle(task, true);
		return task;
	}

	async function add() {
		await onadd();
		let current = tasks[tasks.length - 1];
		record({
			undo: () => isListed(current) && onremove(current),
			redo: async () => {
				current = await create('', false);
			}
		});
	}

	function toggle(task: T, done: boolean) {
		const wasDone = task.done;
		ontoggle(task, done);
		record({
			undo: () => isListed(task) && ontoggle(task, wasDone),
			redo: () => isListed(task) && ontoggle(task, done)
		});
	}

	function rename(task: T, label: string) {
		const previous = task.label;
		onrename(task, label);
		record({
			undo: () => isListed(task) && onrename(task, previous),
			redo: () => isListed(task) && onrename(task, label)
		});
	}

	function remove(task: T) {
		const { label, done } = task;
		let current: T | undefined;
		onremove(task);
		record({
			undo: async () => {
				current = await create(label, done);
			},
			redo: () => current && isListed(current) && onremove(current)
		});
	}

	// Enter on a filled task adds the next one and moves the focus to it
	async function addNext(event: KeyboardEvent & { currentTarget: HTMLInputElement }) {
		if (event.key !== 'Enter' || !event.currentTarget.value.trim()) return;
		await add();
		await tick();
		list.querySelector<HTMLInputElement>('li:last-child input')?.focus();
	}

	// While a label is being typed, Ctrl/Cmd+Z stays the browser's own text undo
	async function undoRedo(event: KeyboardEvent) {
		if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'z' || editing) return;
		event.preventDefault();
		const [from, to] = event.shiftKey ? [future, past] : [past, future];
		const action = from.pop();
		if (!action) return;
		to.push(action);
		await (event.shiftKey ? action.redo() : action.undo());
	}
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div onkeydown={undoRedo}>
	<ul bind:this={list} class="mb-3 flex flex-col gap-1">
		{#each tasks as task (task.id)}
			<li class="group flex items-center gap-2">
				<HabitCheckbox
					checked={task.done}
					label={task.label || 'Untitled task'}
					onchange={(done) => toggle(task, done)}
				/>
				<input
					value={task.label}
					maxlength="200"
					placeholder="Task"
					aria-label="Task label"
					oninput={() => (editing = true)}
					onchange={(event) => {
						editing = false;
						rename(task, event.currentTarget.value);
					}}
					onblur={() => (editing = false)}
					onkeydown={addNext}
					class={['w-full bg-transparent outline-none', task.done && 'text-slate-400 line-through']}
				/>
				<button
					type="button"
					onclick={() => remove(task)}
					aria-label={`Delete ${task.label || 'task'}`}
					class="rounded p-1 text-slate-400 opacity-0 group-hover:opacity-100 hover:bg-red-50 hover:text-red-600 focus-visible:opacity-100"
				>
					<TrashIcon class="size-4" />
				</button>
			</li>
		{/each}
	</ul>

	<button
		type="button"
		onclick={add}
		class="flex items-center gap-1 rounded border border-slate-300 px-3 py-1 text-sm hover:bg-slate-100"
	>
		<PlusIcon class="size-4" />
		{addLabel}
	</button>
</div>
