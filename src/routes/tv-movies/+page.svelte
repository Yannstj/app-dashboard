<script lang="ts">
	import { onMount } from 'svelte';
	import { createMedia, deleteMedia, fetchMedia, updateMedia } from '#lib/api.ts';
	import ConfirmDeleteDialog from '#lib/components/ConfirmDeleteDialog.svelte';
	import MediaDialog from '#lib/components/MediaDialog.svelte';
	import MediaGallery from '#lib/components/MediaGallery.svelte';
	import MediaQueue from '#lib/components/MediaQueue.svelte';
	import MediaWatchList from '#lib/components/MediaWatchList.svelte';
	import PageBanner from '#lib/components/PageBanner.svelte';
	import { todayIso } from '#lib/dates.ts';
	import type { Media, MediaDraft, MediaKind, WatchStatus } from '#lib/types.ts';

	type Editing = { media: Media | null; kind: MediaKind; status: WatchStatus };

	let media = $state<Media[]>([]);
	let editing = $state<Editing | null>(null);
	let mediaToDelete = $state<Media | null>(null);
	let error = $state<string | null>(null);

	const reviewed = (kind: MediaKind) =>
		media.filter((item) => item.kind === kind && item.status === 'watched');
	const toWatch = (kind: MediaKind) =>
		media.filter((item) => item.kind === kind && item.status === 'watchlist');

	const messageOf = (cause: unknown) => (cause instanceof Error ? cause.message : String(cause));

	async function run(action: () => Promise<void>) {
		try {
			await action();
			error = null;
		} catch (cause) {
			error = messageOf(cause);
		}
	}

	onMount(() =>
		run(async () => {
			media = await fetchMedia();
		})
	);

	const add = (kind: MediaKind, status: WatchStatus) => (editing = { media: null, kind, status });
	const edit = (item: Media) => (editing = { media: item, kind: item.kind, status: item.status });

	async function save(kind: MediaKind, draft: MediaDraft) {
		const current = editing;
		editing = null;
		await run(async () => {
			if (current?.media) await updateMedia(current.media.id, draft);
			else await createMedia(kind, draft);
			media = await fetchMedia();
		});
	}

	const markWatched = (item: Media) =>
		run(async () => {
			const { title, posterUrl, genre, rating, review } = item;
			await updateMedia(item.id, {
				title,
				posterUrl,
				genre,
				rating,
				review,
				status: 'watched',
				watchedOn: todayIso()
			});
			media = await fetchMedia();
		});

	const remove = (item: Media) =>
		run(async () => {
			await deleteMedia(item.id);
			media = media.filter((candidate) => candidate.id !== item.id);
		});
</script>

<PageBanner title="TV/Movies" />

<div class="mx-6 mt-8 grid items-start gap-10 lg:grid-cols-[18rem_1fr]">
	<div class="flex flex-col gap-8">
		<MediaQueue {media} onadd={(status) => add('tv', status)} onselect={edit} />
		<MediaWatchList
			title="TV Watch List"
			addLabel="New Show"
			items={toWatch('tv')}
			onadd={() => add('tv', 'watchlist')}
			onselect={edit}
			onwatched={markWatched}
		/>
		<MediaWatchList
			title="Movie Watch List"
			addLabel="New Movie"
			items={toWatch('movie')}
			onadd={() => add('movie', 'watchlist')}
			onselect={edit}
			onwatched={markWatched}
		/>
	</div>

	<div class="flex flex-col gap-10">
		<MediaGallery
			title="TV Show Reviews"
			items={reviewed('tv')}
			onadd={() => add('tv', 'watched')}
			onselect={edit}
		/>
		<MediaGallery
			title="Movie Reviews"
			items={reviewed('movie')}
			onadd={() => add('movie', 'watched')}
			onselect={edit}
		/>
	</div>
</div>

{#if error}
	<p role="alert" class="mx-6 mt-4 text-sm text-red-700">{error}</p>
{/if}
<div class="h-8"></div>

{#if editing}
	<MediaDialog
		media={editing.media}
		kind={editing.kind}
		status={editing.status}
		onsave={save}
		ondelete={() => {
			mediaToDelete = editing?.media ?? null;
			editing = null;
		}}
		onclose={() => (editing = null)}
	/>
{/if}

<ConfirmDeleteDialog
	bind:open={() => mediaToDelete !== null, () => (mediaToDelete = null)}
	title={`Supprimer « ${mediaToDelete?.title ?? ''} » ?`}
	description="Le titre et sa critique seront supprimés définitivement."
	onconfirm={() => mediaToDelete && remove(mediaToDelete)}
/>
