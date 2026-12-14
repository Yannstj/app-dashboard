<script lang="ts">
	import { createRunner } from '#lib/shared/errors.svelte.ts';
	import { onMount } from 'svelte';
	import PlusIcon from 'phosphor-svelte/lib/PlusIcon';
	import {
		createPriorityHabit,
		deletePriorityHabit,
		fetchPriorityHabits,
		updatePriorityHabit
	} from '#lib/habit/api.ts';
	import type { PriorityHabit } from '#lib/habit/types.ts';
	import HighlightCard from '#lib/shared/HighlightCard.svelte';

	const DEFAULT_EMOJI = '✨';

	let habits = $state<PriorityHabit[]>([]);

	const runner = createRunner();
	const run = runner.run;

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
			<HighlightCard highlight={habit} onchange={change} onremove={remove} maxTextLength={200} />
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
	{#if runner.error}
		<p role="alert" class="mt-2 text-xs text-red-700">{runner.error}</p>
	{/if}
</section>
