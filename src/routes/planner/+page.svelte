<script lang="ts">
	import CaretLeftIcon from 'phosphor-svelte/lib/CaretLeftIcon';
	import CaretRightIcon from 'phosphor-svelte/lib/CaretRightIcon';
	import { mondayOf, shiftWeek, weekLabel } from '#lib/shared/dates.ts';
	import MasterTodoList from '#lib/planner/MasterTodoList.svelte';
	import MonthlyOverview from '#lib/planner/MonthlyOverview.svelte';
	import PageBanner from '#lib/layout/PageBanner.svelte';
	import PlannerClock from '#lib/planner/PlannerClock.svelte';
	import SpotifyEmbed from '#lib/layout/SpotifyEmbed.svelte';
	import WeekPlanner from '#lib/planner/WeekPlanner.svelte';

	const thisWeek = mondayOf();
	let weekStart = $state(thisWeek);

	const navButton = 'rounded p-1 text-slate-500 hover:bg-slate-100';
</script>

<PageBanner title="My Planner" />

<div class="mx-6 mt-8 grid items-center gap-8 lg:grid-cols-[auto_1fr]">
	<PlannerClock />
	<SpotifyEmbed
		playlistId={import.meta.env.VITE_SPOTIFY_PLANNER_PLAYLIST_ID}
		title="Planner Spotify playlist"
	/>
</div>

<hr class="mx-6 my-8 border-slate-200" />

<div class="mx-6 mb-4 flex items-center gap-2">
	<button
		type="button"
		onclick={() => (weekStart = shiftWeek(weekStart, -1))}
		aria-label="Previous week"
		class={navButton}
	>
		<CaretLeftIcon class="size-5" />
	</button>
	<span class="min-w-40 text-center font-medium">{weekLabel(weekStart)}</span>
	<button
		type="button"
		onclick={() => (weekStart = shiftWeek(weekStart, 1))}
		aria-label="Next week"
		class={navButton}
	>
		<CaretRightIcon class="size-5" />
	</button>
	<button
		type="button"
		onclick={() => (weekStart = thisWeek)}
		disabled={weekStart === thisWeek}
		class="rounded border border-slate-300 px-3 py-1 text-sm hover:bg-slate-100 disabled:opacity-40"
	>
		This week
	</button>
</div>

<div class="mx-6 grid items-start gap-10 lg:grid-cols-[18rem_1fr]">
	<MasterTodoList />
	<WeekPlanner {weekStart} />
</div>

<hr class="mx-6 my-8 border-slate-200" />

<MonthlyOverview />
<div class="h-8"></div>
