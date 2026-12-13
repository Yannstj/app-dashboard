<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import FileTextIcon from 'phosphor-svelte/lib/FileTextIcon';
	import PlusIcon from 'phosphor-svelte/lib/PlusIcon';
	import { createJournalEntry, fetchJournalEntries } from '#lib/api.ts';
	import firstPhoto from '#lib/assets/journal-1.jpg';
	import secondPhoto from '#lib/assets/journal-2.jpg';
	import thirdPhoto from '#lib/assets/journal-3.jpg';
	import PageBanner from '#lib/components/PageBanner.svelte';
	import SpotifyEmbed from '#lib/components/SpotifyEmbed.svelte';
	import type { JournalEntrySummary } from '#lib/types.ts';

	const photos = [firstPhoto, secondPhoto, thirdPhoto];

	let entries = $state<JournalEntrySummary[]>([]);
	let error = $state<string | null>(null);

	const messageOf = (cause: unknown) => (cause instanceof Error ? cause.message : String(cause));

	onMount(async () => {
		try {
			entries = await fetchJournalEntries();
		} catch (cause) {
			error = messageOf(cause);
		}
	});

	async function addEntry() {
		try {
			const { id } = await createJournalEntry('', '');
			await goto(resolve('/journal/[id]', { id }));
		} catch (cause) {
			error = messageOf(cause);
		}
	}
</script>

<PageBanner title="Journal" />

<div class="mx-6 mt-8 grid items-start gap-8 lg:grid-cols-[14rem_1fr_26rem]">
	<div class="hidden flex-col gap-3 lg:flex">
		{#each photos as photo (photo)}
			<img src={photo} alt="" class="w-full rounded object-cover" />
		{/each}
	</div>

	<section>
		<h2 class="mb-4 text-3xl font-bold">All My Thoughts</h2>
		<ul class="flex flex-col">
			{#each entries as entry (entry.id)}
				<li>
					<a
						href={resolve('/journal/[id]', { id: entry.id })}
						class={[
							'flex items-center gap-2 rounded px-2 py-2 hover:bg-slate-100',
							!entry.title && 'text-slate-400'
						]}
					>
						<FileTextIcon class="size-5 shrink-0" />
						{entry.title || 'Nouvelle page'}
					</a>
				</li>
			{/each}
		</ul>
		<button
			type="button"
			onclick={addEntry}
			class="mt-1 flex items-center gap-2 rounded px-2 py-2 text-slate-500 hover:bg-slate-100"
		>
			<PlusIcon class="size-5" />
			Nouvelle page
		</button>
		{#if error}
			<p role="alert" class="mt-2 text-sm text-red-700">{error}</p>
		{/if}
	</section>

	<SpotifyEmbed
		playlistId={import.meta.env.VITE_SPOTIFY_JOURNAL_PLAYLIST_ID}
		title="Playlist Spotify du journal"
	/>
</div>
<div class="h-8"></div>
