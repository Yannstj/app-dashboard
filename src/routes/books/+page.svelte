<script lang="ts">
	import { onMount } from 'svelte';
	import CaretLeftIcon from 'phosphor-svelte/lib/CaretLeftIcon';
	import CaretRightIcon from 'phosphor-svelte/lib/CaretRightIcon';
	import { createBook, deleteBook, fetchBooks, updateBook } from '#lib/api.ts';
	import BookDialog from '#lib/components/BookDialog.svelte';
	import BookReviews from '#lib/components/BookReviews.svelte';
	import ConfirmDeleteDialog from '#lib/components/ConfirmDeleteDialog.svelte';
	import MonthlyReads from '#lib/components/MonthlyReads.svelte';
	import PageBanner from '#lib/components/PageBanner.svelte';
	import ReadingLists from '#lib/components/ReadingLists.svelte';
	import SpotifyEmbed from '#lib/components/SpotifyEmbed.svelte';
	import type { Book, BookDraft } from '#lib/types.ts';

	let books = $state<Book[]>([]);
	let year = $state(new Date().getFullYear());
	// null : fermé ; { book: null } : création
	let editing = $state<{ book: Book | null } | null>(null);
	let bookToDelete = $state<Book | null>(null);
	let error = $state<string | null>(null);

	// « Books Read » : les livres terminés dans l'année affichée
	const booksReadCount = $derived(
		books.filter((book) => book.finishedOn?.startsWith(`${year}-`)).length
	);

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
			books = await fetchBooks();
		})
	);

	async function save(draft: BookDraft) {
		const current = editing;
		editing = null;
		await run(async () => {
			if (current?.book) await updateBook(current.book.id, draft);
			else await createBook(draft);
			books = await fetchBooks();
		});
	}

	async function remove(book: Book) {
		await run(async () => {
			await deleteBook(book.id);
			books = books.filter((candidate) => candidate.id !== book.id);
		});
	}

	const navButton = 'rounded p-1 hover:bg-slate-100';
</script>

<PageBanner title="Book" />

<div class="mx-6 mt-8 grid items-start gap-8 lg:grid-cols-[20rem_1fr_24rem]">
	<ReadingLists />

	<section class="flex flex-col items-center gap-2 rounded-lg bg-neutral-900 p-10 text-white">
		<h2 class="text-xl font-bold">Books Read</h2>
		<p class="text-5xl font-bold" aria-live="polite">{booksReadCount}</p>
		<div class="flex items-center gap-3 text-sm">
			<button type="button" onclick={() => year--} aria-label="Année précédente" class={navButton}>
				<CaretLeftIcon class="size-4" />
			</button>
			<span>{year}</span>
			<button type="button" onclick={() => year++} aria-label="Année suivante" class={navButton}>
				<CaretRightIcon class="size-4" />
			</button>
		</div>
	</section>

	<SpotifyEmbed
		playlistId={import.meta.env.VITE_SPOTIFY_BOOKS_PLAYLIST_ID}
		title="Playlist Spotify de lecture"
	/>
</div>

<hr class="mx-6 my-8 border-slate-200" />

<div class="mx-6 grid items-start gap-10 xl:grid-cols-2">
	<MonthlyReads {books} {year} />
	<BookReviews
		{books}
		onadd={() => (editing = { book: null })}
		onselect={(book) => (editing = { book })}
	/>
</div>

{#if error}
	<p role="alert" class="mx-6 mt-4 text-sm text-red-700">{error}</p>
{/if}
<div class="h-8"></div>

{#if editing}
	<BookDialog
		book={editing.book}
		onsave={save}
		ondelete={() => {
			bookToDelete = editing?.book ?? null;
			editing = null;
		}}
		onclose={() => (editing = null)}
	/>
{/if}

<ConfirmDeleteDialog
	bind:open={() => bookToDelete !== null, () => (bookToDelete = null)}
	title={`Supprimer « ${bookToDelete?.title ?? ''} » ?`}
	description="Le livre et son avis seront supprimés définitivement."
	onconfirm={() => bookToDelete && remove(bookToDelete)}
/>
