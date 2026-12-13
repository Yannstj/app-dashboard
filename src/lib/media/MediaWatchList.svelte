<script lang="ts">
	import PlusIcon from 'phosphor-svelte/lib/PlusIcon';
	import type { Media } from '#lib/media/types.ts';
	import HabitCheckbox from '#lib/shared/HabitCheckbox.svelte';

	type Props = {
		title: string;
		addLabel: string;
		// Titles to watch of this type
		items: Media[];
		onadd: () => void;
		onselect: (media: Media) => void;
		// Checking a title marks it as watched: it joins the reviews
		onwatched: (media: Media) => void;
	};

	let { title, addLabel, items, onadd, onselect, onwatched }: Props = $props();
</script>

<section>
	<h2 class="mb-4 text-2xl font-bold">{title}</h2>
	<ul class="mb-3 flex flex-col gap-1">
		{#each items as media (media.id)}
			<li class="flex items-center gap-2">
				<HabitCheckbox checked={false} label={media.title} onchange={() => onwatched(media)} />
				<button
					type="button"
					onclick={() => onselect(media)}
					aria-label={`Edit ${media.title}`}
					class="w-full text-left hover:underline"
				>
					{media.title}
				</button>
			</li>
		{/each}
	</ul>
	<button
		type="button"
		onclick={onadd}
		class="flex items-center gap-1 rounded border border-slate-300 px-3 py-1 text-sm hover:bg-slate-100"
	>
		<PlusIcon class="size-4" />
		{addLabel}
	</button>
</section>
