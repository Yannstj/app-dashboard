<script lang="ts" generics="T extends MasterTodo">
	import PlusIcon from 'phosphor-svelte/lib/PlusIcon';
	import TrashIcon from 'phosphor-svelte/lib/TrashIcon';
	import type { MasterTodo } from '#lib/shared/types.ts';
	import HabitCheckbox from '#lib/shared/HabitCheckbox.svelte';

	type Props = {
		tasks: T[];
		onadd: () => void;
		ontoggle: (task: T, done: boolean) => void;
		onrename: (task: T, label: string) => void;
		onremove: (task: T) => void;
		addLabel?: string;
	};

	let { tasks, onadd, ontoggle, onrename, onremove, addLabel = 'Add Task' }: Props = $props();
</script>

<ul class="mb-3 flex flex-col gap-1">
	{#each tasks as task (task.id)}
		<li class="group flex items-center gap-2">
			<HabitCheckbox
				checked={task.done}
				label={task.label || 'Untitled task'}
				onchange={(done) => ontoggle(task, done)}
			/>
			<input
				value={task.label}
				maxlength="200"
				placeholder="Task"
				aria-label="Task label"
				onchange={(event) => onrename(task, event.currentTarget.value)}
				class={['w-full bg-transparent outline-none', task.done && 'text-slate-400 line-through']}
			/>
			<button
				type="button"
				onclick={() => onremove(task)}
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
	onclick={onadd}
	class="flex items-center gap-1 rounded border border-slate-300 px-3 py-1 text-sm hover:bg-slate-100"
>
	<PlusIcon class="size-4" />
	{addLabel}
</button>
