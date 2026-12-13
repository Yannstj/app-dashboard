<script lang="ts">
	import MonthlyOverview from '#lib/components/MonthlyOverview.svelte';
	import PageBanner from '#lib/components/PageBanner.svelte';
	import SpotifyEmbed from '#lib/components/SpotifyEmbed.svelte';
	import WorkoutRoutine from '#lib/components/WorkoutRoutine.svelte';
</script>

<PageBanner title="Workouts" />

<div class="mx-6 mt-8">
	<WorkoutRoutine />
</div>

<MonthlyOverview calendar="workouts" title="Workouts" />

<div class="mx-6 mt-6 max-w-xl">
	<SpotifyEmbed
		playlistId={import.meta.env.VITE_SPOTIFY_WORKOUTS_PLAYLIST_ID}
		title="Playlist Spotify des workouts"
	/>
</div>
<div class="h-8"></div>
