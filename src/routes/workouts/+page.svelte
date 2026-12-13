<script lang="ts">
	import MonthlyOverview from '#lib/planner/MonthlyOverview.svelte';
	import PageBanner from '#lib/layout/PageBanner.svelte';
	import SpotifyEmbed from '#lib/layout/SpotifyEmbed.svelte';
	import WorkoutRoutine from '#lib/workout/WorkoutRoutine.svelte';
</script>

<PageBanner title="Workouts" />

<div class="mx-6 mt-8">
	<WorkoutRoutine />
</div>

<MonthlyOverview calendar="workouts" title="Workouts" />

<div class="mx-6 mt-6 max-w-xl">
	<SpotifyEmbed
		playlistId={import.meta.env.VITE_SPOTIFY_WORKOUTS_PLAYLIST_ID}
		title="Workouts Spotify playlist"
	/>
</div>
<div class="h-8"></div>
