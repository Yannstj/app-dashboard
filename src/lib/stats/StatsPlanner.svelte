<script lang="ts">
	import { fetchPlannerStats } from '#lib/stats/api.ts';
	import StatBar from '#lib/stats/StatBar.svelte';
	import { weekLabel } from '#lib/shared/dates.ts';
	import { messageOf } from '#lib/shared/errors.svelte.ts';
	import type { PlannerStats } from '#lib/stats/types.ts';

	let stats = $state<PlannerStats | null>(null);
	let error = $state<string | null>(null);

	$effect(() => {
		fetchPlannerStats().then(
			(result) => (stats = result),
			(cause) => (error = messageOf(cause))
		);
	});
</script>

<section
	aria-labelledby="stats-planner"
	class="rounded-xl border border-slate-200 bg-surface p-6 shadow-sm"
>
	<h2 id="stats-planner" class="mb-5 border-b border-slate-100 pb-3 text-2xl font-bold">Planner</h2>
	{#if error}
		<p role="alert" class="text-sm text-red-700">{error}</p>
	{:else if stats}
		<div class="grid gap-x-10 gap-y-3 md:grid-cols-2">
			{#each stats.weeks as week (week.weekStart)}
				<StatBar
					label={weekLabel(week.weekStart)}
					value={week.total ? Math.round((week.done / week.total) * 100) : 0}
					display="{week.done} / {week.total}"
				/>
			{/each}
		</div>
	{/if}
</section>
