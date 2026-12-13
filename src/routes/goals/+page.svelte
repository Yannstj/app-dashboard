<script lang="ts">
	import { goalHorizonLabel } from '#lib/goal-horizon.ts';
	import { createRunner } from '#lib/errors.svelte.ts';
	import { onMount } from 'svelte';
	import { createGoal, deleteGoal, fetchGoals, updateGoal } from '#lib/api.ts';
	import ConfirmDeleteDialog from '#lib/components/ConfirmDeleteDialog.svelte';
	import GoalDialog from '#lib/components/GoalDialog.svelte';
	import GoalGallery from '#lib/components/GoalGallery.svelte';
	import PageBanner from '#lib/components/PageBanner.svelte';
	import VisionBoard from '#lib/components/VisionBoard.svelte';
	import type { Goal, GoalDraft, GoalHorizon } from '#lib/types.ts';

	type Editing = { goal: Goal | null; horizon: GoalHorizon };

	let goals = $state<Goal[]>([]);
	let editing = $state<Editing | null>(null);
	let goalToDelete = $state<Goal | null>(null);

	const shortTermGoals = $derived(goals.filter((goal) => goal.horizon === 'short_term'));
	const longTermGoals = $derived(goals.filter((goal) => goal.horizon === 'long_term'));

	const runner = createRunner();
	const run = runner.run;

	onMount(() =>
		run(async () => {
			goals = await fetchGoals();
		})
	);

	async function save(draft: GoalDraft) {
		const current = editing;
		editing = null;
		await run(async () => {
			if (current?.goal) await updateGoal(current.goal.id, draft);
			else await createGoal(draft);
			goals = await fetchGoals();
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
	/>
{/if}

<ConfirmDeleteDialog
	bind:open={() => goalToDelete !== null, () => (goalToDelete = null)}
	title={`Supprimer « ${goalToDelete?.title ?? ''} » ?`}
	description="L'objectif sera supprimé définitivement."
	onconfirm={() => goalToDelete && remove(goalToDelete)}
/>
