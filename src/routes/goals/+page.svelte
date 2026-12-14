<script lang="ts">
	import { goalHorizonLabel } from '#lib/goal/goal-horizon.ts';
	import { createRunner } from '#lib/shared/errors.svelte.ts';
	import { onMount } from 'svelte';
	import { createGoal, deleteGoal, fetchGoals, updateGoal } from '#lib/goal/api.ts';
	import ConfirmDeleteDialog from '#lib/shared/ConfirmDeleteDialog.svelte';
	import GoalDialog from '#lib/goal/GoalDialog.svelte';
	import GoalGallery from '#lib/goal/GoalGallery.svelte';
	import PageBanner from '#lib/layout/PageBanner.svelte';
	import VisionBoard from '#lib/goal/VisionBoard.svelte';
	import type { Goal, GoalDraft, GoalHorizon } from '#lib/goal/types.ts';

	type Editing = { goal: Goal | null; horizon: GoalHorizon };

	let goals = $state<Goal[]>([]);
	let editing = $state<Editing | null>(null);
	let goalToDelete = $state<Goal | null>(null);

	const shortTermGoals = $derived(goals.filter((goal) => goal.horizon === 'short_term'));
	const longTermGoals = $derived(goals.filter((goal) => goal.horizon === 'long_term'));

	const runner = createRunner();
	const run = runner.run;

	// A new dialog must not open with the error of a previous operation
	$effect(() => {
		if (editing) runner.error = null;
	});

	onMount(() =>
		run(async () => {
			goals = await fetchGoals();
		})
	);

	async function save(draft: GoalDraft) {
		const current = editing;
		await run(async () => {
			if (current?.goal) await updateGoal(current.goal.id, draft);
			else await createGoal(draft);
			goals = await fetchGoals();
			editing = null;
		});
	}

	async function remove(goal: Goal) {
		await run(async () => {
			await deleteGoal(goal.id);
			goals = goals.filter((candidate) => candidate.id !== goal.id);
		});
	}
</script>

<PageBanner title="Goals & Vision Boards" />

<div class="mx-6 mt-8 flex flex-col gap-10">
	<GoalGallery
		title={goalHorizonLabel('short_term')}
		goals={shortTermGoals}
		onadd={() => (editing = { goal: null, horizon: 'short_term' })}
		onselect={(goal) => (editing = { goal, horizon: goal.horizon })}
	/>
	<GoalGallery
		title={goalHorizonLabel('long_term')}
		goals={longTermGoals}
		onadd={() => (editing = { goal: null, horizon: 'long_term' })}
		onselect={(goal) => (editing = { goal, horizon: goal.horizon })}
	/>
	{#if runner.error}
		<p role="alert" class="text-sm text-red-700">{runner.error}</p>
	{/if}

	<VisionBoard />
</div>
<div class="h-8"></div>

{#if editing}
	<GoalDialog
		goal={editing.goal}
		horizon={editing.horizon}
		onsave={save}
		ondelete={() => {
			goalToDelete = editing?.goal ?? null;
			editing = null;
		}}
		onclose={() => (editing = null)}
		error={runner.error}
	/>
{/if}

<ConfirmDeleteDialog
	bind:open={() => goalToDelete !== null, () => (goalToDelete = null)}
	title={`Delete “${goalToDelete?.title ?? ''}”?`}
	description="This goal will be permanently deleted."
	onconfirm={() => goalToDelete && remove(goalToDelete)}
/>
