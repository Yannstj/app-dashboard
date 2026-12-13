<script lang="ts">
	import { monthColors } from '#lib/shared/month-colors.ts';
	import type { Book } from '#lib/media/types.ts';

	let { books, year }: { books: Book[]; year: number } = $props();

	const EMOJIS = ['🎄', '🍒', '🧚', '🧸', '🌷', '🕊️', '🌊', '🍹', '🌻', '👻', '🍁', '⛄'];

	const MONTHS = Array.from({ length: 12 }, (_, index) => ({
		number: index + 1,
		emoji: EMOJIS[index],
		color: monthColors[index],
		name: new Date(2000, index).toLocaleDateString('en-US', { month: 'long' })
	}));

	// finishedOn is in YYYY-MM-DD format
	const finishedIn = (month: number) =>
		books.filter((book) =>
			book.finishedOn?.startsWith(`${year}-${String(month).padStart(2, '0')}`)
		);
</script>

<section>
	<h2 class="mb-4 text-2xl font-bold">Monthly Reads</h2>
	<ul class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
		{#each MONTHS as month (month.number)}
			{@const monthBooks = finishedIn(month.number)}
			<li class="overflow-hidden rounded-lg border border-slate-200">
				<div class="h-28" style:background-color={month.color}></div>
				<div class="p-3">
					<h3 class="mb-1 font-semibold">
						<span aria-hidden="true">{month.emoji}</span>
						{month.name} Reads
					</h3>
					{#if monthBooks.length}
						<ul class="text-sm text-slate-600">
							{#each monthBooks as book (book.id)}
								<li>{book.title}</li>
							{/each}
						</ul>
					{:else}
						<p class="text-sm text-slate-300">—</p>
					{/if}
				</div>
			</li>
		{/each}
	</ul>
</section>
