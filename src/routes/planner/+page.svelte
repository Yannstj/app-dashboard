<script lang="ts">
	import CaretLeftIcon from 'phosphor-svelte/lib/CaretLeftIcon';
	import CaretRightIcon from 'phosphor-svelte/lib/CaretRightIcon';
	import { mondayOf, shiftWeek, weekLabel } from '#lib/dates.ts';
	import MasterTodoList from '#lib/components/MasterTodoList.svelte';
	import MonthlyOverview from '#lib/components/MonthlyOverview.svelte';
	import PageBanner from '#lib/components/PageBanner.svelte';
	import PlannerClock from '#lib/components/PlannerClock.svelte';
	import SpotifyEmbed from '#lib/components/SpotifyEmbed.svelte';
	import WeekPlanner from '#lib/components/WeekPlanner.svelte';

	const thisWeek = mondayOf();
	let weekStart = $state(thisWeek);

	const navButton = 'rounded p-1 text-slate-500 hover:bg-slate-100';
</script>

<PageBanner title="My Planner" />

<div class="mx-6 mt-8 grid items-center gap-8 lg:grid-cols-[auto_1fr]">
	<PlannerClock />
	<SpotifyEmbed
		playlistId={import.meta.env.VITE_SPOTIFY_PLANNER_PLAYLIST_ID}
		title="Playlist Spotify du planner"
	/>
</div>

<hr class="mx-6 my-8 border-slate-200" />

<div class="mx-6 mb-4 flex items-center gap-2">
	<button
		type="button"
		onclick={() => (weekStart = shiftWeek(weekStart, -1))}
		aria-label="Semaine précédente"
		class={navButton}
	>
		<CaretLeftIcon class="size-5" />
	</button>
	<span class="min-w-40 text-center font-medium">{weekLabel(weekStart)}</span>
	<button
		type="button"
		onclick={() => (weekStart = shiftWeek(weekStart, 1))}
		aria-label="Semaine suivante"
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
		Cette semaine
	</button>
</div>

<div class="mx-6 grid items-start gap-10 lg:grid-cols-[18rem_1fr]">
	<MasterTodoList />
	<WeekPlanner {weekStart} />
</div>

<hr class="mx-6 my-8 border-slate-200" />

<MonthlyOverview />
<div class="h-8"></div>
