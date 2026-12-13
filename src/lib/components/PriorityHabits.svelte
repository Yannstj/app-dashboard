<script lang="ts">
	import { onMount } from 'svelte';
	import PlusIcon from 'phosphor-svelte/lib/PlusIcon';
	import {
		createPriorityHabit,
		deletePriorityHabit,
		fetchPriorityHabits,
		updatePriorityHabit
	} from '#lib/api.ts';
	import type { PriorityHabit } from '#lib/types.ts';
	import HighlightCard from './HighlightCard.svelte';

	const DEFAULT_EMOJI = '✨';

	let habits = $state<PriorityHabit[]>([]);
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
			habits = await fetchPriorityHabits();
		})
	);

	const add = () =>
		run(async () => {
			const { id } = await createPriorityHabit(DEFAULT_EMOJI);
			habits.push({ id, emoji: DEFAULT_EMOJI, text: '' });
		});

	const change = (habit: PriorityHabit, emoji: string, text: string) => {
		if (!emoji || (emoji === habit.emoji && text === habit.text)) return;
		return run(async () => {
			await updatePriorityHabit(habit.id, emoji, text);
			habit.emoji = emoji;
			habit.text = text;
		});
	};

	const remove = (habit: PriorityHabit) =>
		run(async () => {
			await deletePriorityHabit(habit.id);
			habits = habits.filter((candidate) => candidate.id !== habit.id);
		});
</script>

<section>
	<h2 class="mb-4 text-3xl font-bold">Priority Habits</h2>
	<div class="mb-4 flex flex-col gap-3">
		{#each habits as habit (habit.id)}
			<HighlightCard highlight={habit} onchange={change} onremove={remove} />
		{/each}
	</div>
	<button
		type="button"
		onclick={add}
		class="flex items-center gap-1 rounded border border-slate-300 px-3 py-1 text-sm hover:bg-slate-100"
	>
		<PlusIcon class="size-4" />
		New Habit
	</button>
	{#if error}
		<p role="alert" class="mt-2 text-xs text-red-700">{error}</p>
	{/if}
</section>
