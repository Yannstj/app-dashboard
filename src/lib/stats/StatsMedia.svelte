<script lang="ts">
	import { fetchMediaStats } from '#lib/stats/api.ts';
	import StatBar from '#lib/stats/StatBar.svelte';
	import { MONTH_LABELS } from '#lib/shared/dates.ts';
	import { messageOf } from '#lib/shared/errors.svelte.ts';
	import { starsOf } from '#lib/shared/rating.ts';
	import type { MediaStats } from '#lib/stats/types.ts';

	let { year }: { year: number } = $props();

	let stats = $state<MediaStats | null>(null);
	let error = $state<string | null>(null);

	$effect(() => {
		stats = null;
		const controller = new AbortController();
		fetchMediaStats(year, controller.signal).then(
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
</script>

<section
	aria-labelledby="stats-media"
	class="rounded-xl border border-slate-200 bg-surface p-6 shadow-sm"
>
	<h2 id="stats-media" class="mb-5 border-b border-slate-100 pb-3 text-2xl font-bold">TV/Movies</h2>
	{#if error}
		<p role="alert" class="text-sm text-red-700">{error}</p>
	{:else if stats}
		<dl class="mb-6 grid grid-cols-3 gap-4 text-center">
			<div class="rounded-xl bg-slate-50 p-4">
				<dd class="text-3xl font-bold text-emerald-700">{stats.movies}</dd>
				<dt class="text-sm text-slate-600">Movies</dt>
			</div>
			<div class="rounded-xl bg-slate-50 p-4">
				<dd class="text-3xl font-bold text-emerald-700">{stats.tvShows}</dd>
				<dt class="text-sm text-slate-600">TV shows</dt>
			</div>
			<div class="rounded-xl bg-slate-50 p-4">
				<dd class="text-xl font-bold text-emerald-700">
					{#if stats.averageRating === null}
						No rating yet
					{:else}
						{starsOf(Math.round(stats.averageRating * 2))}
					{/if}
				</dd>
				<dt class="text-sm text-slate-600">Average rating</dt>
			</div>
		</dl>

		<h3 class="mb-3 text-sm font-semibold tracking-wide text-slate-500 uppercase">
			Watched per month
		</h3>
		<div class="grid gap-x-10 gap-y-3 md:grid-cols-2">
			{#each stats.perMonth as count, index (index)}
				<StatBar
					label={MONTH_LABELS[index]}
					value={count}
					max={Math.max(...stats.perMonth)}
					display={String(count)}
				/>
			{/each}
		</div>
	{/if}
</section>
