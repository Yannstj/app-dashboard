<script lang="ts">
	import CaretLeftIcon from 'phosphor-svelte/lib/CaretLeftIcon';
	import CaretRightIcon from 'phosphor-svelte/lib/CaretRightIcon';
	import PageBanner from '#lib/components/PageBanner.svelte';
	import StatsBooks from '#lib/components/StatsBooks.svelte';
	import StatsHabits from '#lib/components/StatsHabits.svelte';
	import StatsMedia from '#lib/components/StatsMedia.svelte';
	import StatsPlanner from '#lib/components/StatsPlanner.svelte';

	let year = $state(new Date().getFullYear());

	const navButton = 'rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900';
</script>

<PageBanner title="Stats" />

<div class="mx-6 mt-8 flex items-center justify-center gap-3">
	<button type="button" onclick={() => year--} aria-label="Previous year" class={navButton}>
		<CaretLeftIcon class="size-4" />
	</button>
	<span class="w-16 text-center text-xl font-bold">{year}</span>
	<button type="button" onclick={() => year++} aria-label="Next year" class={navButton}>
		<CaretRightIcon class="size-4" />
	</button>
</div>

<div class="mx-auto my-8 flex max-w-4xl flex-col gap-8 px-6">
	<StatsHabits {year} />
	<StatsBooks {year} />
	<StatsMedia {year} />
	<StatsPlanner />
</div>
