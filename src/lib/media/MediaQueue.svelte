<script lang="ts">
	import PlusIcon from 'phosphor-svelte/lib/PlusIcon';
	import type { Media, WatchStatus } from '#lib/media/types.ts';

	type Props = {
		media: Media[];
		onadd: (status: WatchStatus) => void;
		onselect: (media: Media) => void;
	};

	let { media, onadd, onselect }: Props = $props();

	const QUEUES: { status: WatchStatus; title: string }[] = [
		{ status: 'watching', title: 'Currently Watching:' },
		{ status: 'up_next', title: 'Up Next:' }
	];
</script>

<div class="flex flex-col gap-8">
	{#each QUEUES as { status, title } (status)}
		<section>
			<h2 class="mb-4 text-2xl font-bold">{title}</h2>
			<ul class="mb-3 flex flex-col gap-3">
				{#each media.filter((candidate) => candidate.status === status) as item (item.id)}
					<li>
						<button
							type="button"
							onclick={() => onselect(item)}
							aria-label={`Edit ${item.title}`}
							class="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-surface px-4 py-4 text-left shadow-sm hover:shadow-md"
						>
							<span aria-hidden="true" class="text-xl">{item.kind === 'tv' ? '📺' : '🎬'}</span>
							{item.title}
						</button>
					</li>
				{/each}
			</ul>
			<button
				type="button"
				onclick={() => onadd(status)}
				class="flex items-center gap-1 rounded border border-slate-300 px-3 py-1 text-sm hover:bg-slate-100"
			>
				<PlusIcon class="size-4" />
				New
			</button>
		</section>
	{/each}
</div>
