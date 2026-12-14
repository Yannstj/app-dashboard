<script lang="ts">
	import PlusIcon from 'phosphor-svelte/lib/PlusIcon';
	import type { Book } from '#lib/media/types.ts';

	type Props = {
		books: Book[];
		onadd: () => void;
		onselect: (book: Book) => void;
	};

	let { books, onadd, onselect }: Props = $props();
</script>

<section>
	<h2 class="mb-4 text-2xl font-bold">Book Reviews</h2>
	<ul class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
		{#each books as book (book.id)}
			<li>
				<button
					type="button"
					onclick={() => onselect(book)}
					aria-label={`Edit ${book.title}`}
					class="block w-full overflow-hidden rounded-lg border border-slate-200 text-left shadow-sm hover:shadow-md"
				>
					{#if book.coverUrl}
						<img src={book.coverUrl} alt="" class="h-48 w-full object-contain" />
					{:else}
						<div class="h-48 w-full bg-slate-100"></div>
					{/if}
					<div class="flex flex-col gap-1 p-3">
						<span class="font-medium">{book.title}</span>
						{#if book.author}
							<span class="text-sm text-slate-600">{book.author}</span>
						{/if}
						<div class="flex items-center gap-2 text-sm">
							{#if book.rating}
								<span role="img" aria-label={`${book.rating} out of 5`} class="text-amber-500">
									{'★'.repeat(book.rating)}
								</span>
							{/if}
							{#if book.genre}
								<span class="rounded bg-slate-100 px-2 py-0.5 text-xs">{book.genre}</span>
							{/if}
						</div>
					</div>
				</button>
			</li>
		{/each}
	</ul>
	<button
		type="button"
		onclick={onadd}
		class="mt-3 flex items-center gap-2 rounded px-2 py-2 text-slate-500 hover:bg-slate-100"
	>
		<PlusIcon class="size-5" />
		New book
	</button>
</section>
