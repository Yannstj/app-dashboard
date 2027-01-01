<script lang="ts" generics="T extends MasterTodo">
	import { tick } from 'svelte';
	import DotsSixVerticalIcon from 'phosphor-svelte/lib/DotsSixVerticalIcon';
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
		// Only lists whose order is saved pass it: it enables priority moves and inserting under a task
		onreorder?: (ordered: T[]) => void | Promise<void>;
		addLabel?: string;
	};

	let {
		tasks,
		onadd,
		ontoggle,
		onrename,
		onremove,
		onreorder,
		addLabel = 'Add Task'
	}: Props = $props();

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

	// Tasks added since a snapshot stay at the end
	const orderedLike = (snapshot: T[]) => [
		...snapshot.filter(isListed),
		...tasks.filter((task) => !snapshot.includes(task))
	];

	// Drag and drop: the handle starts the drag, the row under the cursor is the drop target
	let dragged = $state<T>();
	let dropTarget = $state<T>();

	function startDrag(event: DragEvent, task: T) {
		dragged = task;
		event.dataTransfer?.setDragImage((event.currentTarget as HTMLElement).closest('li')!, 0, 0);
	}

	async function drop() {
		const task = dragged;
		const target = dropTarget;
		dragged = dropTarget = undefined;
		if (task && target && task !== target) await moveTo(task, tasks.indexOf(target));
	}

	async function moveTo(task: T, target: number) {
		if (!onreorder || target < 0 || target >= tasks.length) return;
		const before = [...tasks];
		const after = [...tasks];
		after.splice(tasks.indexOf(task), 1);
		after.splice(target, 0, task);
		await onreorder(after);
		record({
			undo: () => onreorder(orderedLike(before)),
			redo: () => onreorder(orderedLike(after))
		});
		await tick();
		inputs()[target]?.focus();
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

	const inputs = () => [
		...list.querySelectorAll<HTMLTextAreaElement>('textarea[aria-label="Task label"]')
	];

	// Labels wrap on several lines, so Enter never inserts a line break: on a filled task it adds
	// the next one right under it (at the end if the order is not saved) and moves the focus to it.
	// Alt+Up/Down moves the task.
	async function onTaskKey(event: KeyboardEvent & { currentTarget: HTMLTextAreaElement }, task: T) {
		if (event.altKey && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) {
			event.preventDefault();
			await moveTo(task, tasks.indexOf(task) + (event.key === 'ArrowUp' ? -1 : 1));
			return;
		}
		if (event.key !== 'Enter') return;
		event.preventDefault();
		if (!event.currentTarget.value.trim()) return;
		const position = tasks.indexOf(task) + 1;
		await add();
		if (onreorder) {
			const created = tasks[tasks.length - 1];
			const ordered = tasks.filter((candidate) => candidate !== created);
			ordered.splice(position, 0, created);
			await onreorder(ordered);
		}
		await tick();
		inputs()[onreorder ? position : tasks.length - 1]?.focus();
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
			<li
				class={[
					'group flex items-center gap-2 rounded',
					dragged && dropTarget === task && dragged !== task && 'bg-slate-100',
					dragged === task && 'opacity-40'
				]}
				ondragover={(event) => {
					if (!dragged) return;
					event.preventDefault();
					dropTarget = task;
				}}
				ondrop={drop}
			>
				{#if onreorder}
					<span
						draggable="true"
						role="presentation"
						title="Drag to reorder (or Alt+Up/Down)"
						ondragstart={(event) => startDrag(event, task)}
						ondragend={() => (dragged = dropTarget = undefined)}
						class="cursor-grab text-slate-400 opacity-0 group-hover:opacity-100"
					>
						<DotsSixVerticalIcon class="size-4" />
					</span>
				{/if}
				<HabitCheckbox
					checked={task.done}
					label={task.label || 'Untitled task'}
					onchange={(done) => toggle(task, done)}
				/>
				<textarea
					value={task.label}
					rows="1"
					maxlength="200"
					placeholder="Task"
					aria-label="Task label"
					oninput={() => (editing = true)}
					onchange={(event) => {
						editing = false;
						rename(task, event.currentTarget.value);
					}}
					onblur={() => (editing = false)}
					onkeydown={(event) => onTaskKey(event, task)}
					class={[
						'field-sizing-content w-full resize-none bg-transparent outline-none',
						task.done && 'text-slate-400 line-through'
					]}></textarea>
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
