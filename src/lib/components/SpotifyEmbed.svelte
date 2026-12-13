<script lang="ts">
	// The id is in a Spotify playlist URL: open.spotify.com/playlist/<id>
	let { playlistId, title }: { playlistId: string | undefined; title: string } = $props();
</script>

{#if playlistId}
	<iframe
		{title}
		src={`https://open.spotify.com/embed/playlist/${playlistId}`}
		allow="encrypted-media"
		loading="lazy"
		class="h-96 w-full rounded-2xl border-0"
	></iframe>
{:else}
	<div
		class="flex h-48 w-full items-center justify-center rounded-2xl bg-neutral-100 p-6 text-center text-sm text-slate-500"
	>
		Spotify playlist not configured: add its ID to the front-end .env file.
	</div>
{/if}
