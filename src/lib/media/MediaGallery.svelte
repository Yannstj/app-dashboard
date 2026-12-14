<script lang="ts">
	import PlusIcon from 'phosphor-svelte/lib/PlusIcon';
	import { starsOf } from '#lib/shared/rating.ts';
	import type { Media } from '#lib/media/types.ts';

	type Props = {
		title: string;
		// Already watched titles of this type
		items: Media[];
		onadd: () => void;
		onselect: (media: Media) => void;
	};

	let { title, items, onadd, onselect }: Props = $props();
</script>

<section>
	<h2 class="mb-4 text-2xl font-bold">{title}</h2>
	<ul class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
		{#each items as media (media.id)}
			<li>
				<button
					type="button"
					onclick={() => onselect(media)}
					aria-label={`Edit ${media.title}`}
					class="block w-full overflow-hidden rounded-lg border border-slate-200 text-left shadow-sm hover:shadow-md"
				>
					{#if media.posterUrl}
						<img src={media.posterUrl} alt="" class="h-56 w-full object-contain" />
					{:else}
						<div class="h-56 w-full bg-slate-100"></div>
					{/if}
					<div class="flex flex-col gap-1 p-3">
						<span class="font-medium">{media.title}</span>
						<div class="flex items-center gap-2 text-sm">
							{#if media.rating}
								<span role="img" aria-label={`${media.rating / 2} out of 5`} class="text-amber-500">
									{starsOf(media.rating)}
								</span>
							{/if}
							{#if media.genre}
								<span class="rounded bg-slate-100 px-2 py-0.5 text-xs">{media.genre}</span>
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
		New review
	</button>
</section>
