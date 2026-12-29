<script lang="ts">
	import { fetchHabitStats } from '#lib/stats/api.ts';
	import StatBar from '#lib/stats/StatBar.svelte';
	import { MONTH_LABELS } from '#lib/shared/dates.ts';
	import { messageOf } from '#lib/shared/errors.svelte.ts';
	import type { HabitStats } from '#lib/stats/types.ts';

	let { year }: { year: number } = $props();

	let stats = $state<HabitStats | null>(null);
	let error = $state<string | null>(null);

	$effect(() => {
		stats = null;
		const controller = new AbortController();
		fetchHabitStats(year, controller.signal).then(
			(result) => {
				stats = result;
				error = null;
			},
			(cause) => {
				if (!controller.signal.aborted) error = messageOf(cause);
			}
		);
		return () => controller.abort();
	});

	// Current month for the current year, otherwise the average rate of the year
	const headlineRate = $derived.by(() => {
		if (!stats) return 0;
		if (year === new Date().getFullYear()) {
			return stats.monthlyRates.find((row) => row.month === new Date().getMonth() + 1)?.rate ?? 0;
		}
		const done = stats.monthlyRates.reduce((sum, row) => sum + row.done, 0);
		const possible = stats.monthlyRates.reduce((sum, row) => sum + row.possible, 0);
		return possible ? Math.round((done / possible) * 100) : 0;
	});
	const bestStreak = $derived(Math.max(0, ...(stats?.habits.map((h) => h.bestStreak) ?? [])));
	const currentStreak = $derived(Math.max(0, ...(stats?.habits.map((h) => h.currentStreak) ?? [])));
</script>

<section
	aria-labelledby="stats-habits"
	class="rounded-xl border border-slate-200 bg-surface p-6 shadow-sm"
>
	<h2 id="stats-habits" class="mb-5 border-b border-slate-100 pb-3 text-2xl font-bold">Habits</h2>
	{#if error}
		<p role="alert" class="text-sm text-red-700">{error}</p>
	{:else if stats}
		<dl class="mb-6 grid grid-cols-3 gap-4 text-center">
			<div class="rounded-xl bg-slate-50 p-4">
				<dd class="text-3xl font-bold text-emerald-700">{headlineRate}%</dd>
				<dt class="text-sm text-slate-600">
					{year === new Date().getFullYear() ? 'This month' : 'Average rate'}
				</dt>
			</div>
			<div class="rounded-xl bg-slate-50 p-4">
				<dd class="text-3xl font-bold text-emerald-700">{bestStreak}</dd>
				<dt class="text-sm text-slate-600">Best streak (days)</dt>
			</div>
			<div class="rounded-xl bg-slate-50 p-4">
				<dd class="text-3xl font-bold text-emerald-700">{currentStreak}</dd>
				<dt class="text-sm text-slate-600">Longest current streak (days)</dt>
			</div>
		</dl>

		<h3 class="mb-3 text-sm font-semibold tracking-wide text-slate-500 uppercase">Rate by month</h3>
		<div class="mb-8 grid gap-x-10 gap-y-3 md:grid-cols-2">
			{#each stats.monthlyRates as row (row.month)}
				<StatBar label={MONTH_LABELS[row.month - 1]} value={row.rate} display="{row.rate}%" />
			{/each}
		</div>

		<h3 class="mb-3 text-sm font-semibold tracking-wide text-slate-500 uppercase">By habit</h3>
		<ul class="flex flex-col gap-3">
			{#each stats.habits as habit (habit.id)}
				<li>
					<StatBar label={habit.name} value={habit.rate} display="{habit.rate}%" />
					<p class="ml-31 text-xs text-slate-600">
						Current streak: {habit.currentStreak} days · Best streak: {habit.bestStreak} days
					</p>
				</li>
			{/each}
		</ul>
	{/if}
</section>
