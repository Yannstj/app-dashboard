<script lang="ts">
	import PlusIcon from 'phosphor-svelte/lib/PlusIcon';
	import { dayLabel } from '#lib/shared/dates.ts';
	import { tripTagOf } from '#lib/travel/trip-tag.ts';
	import type { Trip } from '#lib/travel/types.ts';

	type Props = {
		title: string;
		trips: Trip[];
		onadd: () => void;
		onselect: (trip: Trip) => void;
	};

	let { title, trips, onadd, onselect }: Props = $props();
</script>

<section>
	<h3 class="mb-3 text-xl font-semibold">{title}</h3>
	<ul class="grid gap-4 sm:grid-cols-2">
		{#each trips as trip (trip.id)}
			{@const tag = tripTagOf(trip.tag)}
			<li>
				<button
					type="button"
					onclick={() => onselect(trip)}
					aria-label={`Edit ${trip.title}`}
					class="block w-full overflow-hidden rounded-lg border border-slate-200 text-left shadow-sm hover:shadow-md"
				>
					{#if trip.imageUrl}
						<img src={trip.imageUrl} alt="" class="h-36 w-full object-cover" />
					{:else}
						<div class="h-36 w-full bg-slate-100"></div>
					{/if}
					<div class="flex flex-col gap-2 p-3">
						<span class="font-medium">{trip.title}</span>
						<span class="text-sm text-slate-500">
							{dayLabel(trip.startDate)} → {dayLabel(trip.endDate)}
						</span>
						<span class={['w-fit rounded px-2 py-0.5 text-xs', tag.chipClass]}>{tag.label}</span>
					</div>
				</button>
			</li>
		{/each}
		<li>
			<button
				type="button"
				onclick={onadd}
				class="flex h-full min-h-24 w-full items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 text-slate-500 hover:bg-slate-100"
			>
				<PlusIcon class="size-5" />
				New
			</button>
		</li>
	</ul>
</section>
