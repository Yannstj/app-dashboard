<script lang="ts">
	import { onMount } from 'svelte';
	import PlusIcon from 'phosphor-svelte/lib/PlusIcon';
	import {
		createReadingListItem,
		deleteReadingListItem,
		fetchReadingListItems,
		updateReadingListItem
	} from '#lib/api.ts';
	import type { ReadingList, ReadingListItem } from '#lib/types.ts';
	import HighlightCard from './HighlightCard.svelte';

	const DEFAULT_EMOJI = '📖';

	const LISTS: { list: ReadingList; title: string }[] = [
		{ list: 'current', title: 'Current Reads:' },
		{ list: 'up_next', title: 'Up Next:' }
	];

	let items = $state<ReadingListItem[]>([]);
	let error = $state<string | null>(null);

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
			items = await fetchReadingListItems();
		})
	);

	const add = (list: ReadingList) =>
		run(async () => {
			const { id } = await createReadingListItem(list, DEFAULT_EMOJI);
			items.push({ id, list, emoji: DEFAULT_EMOJI, text: '' });
		});

	const change = (item: ReadingListItem, emoji: string, text: string) => {
		if (!emoji || (emoji === item.emoji && text === item.text)) return;
		return run(async () => {
			await updateReadingListItem(item.id, emoji, text);
			item.emoji = emoji;
			item.text = text;
		});
	};

	const remove = (item: ReadingListItem) =>
		run(async () => {
			await deleteReadingListItem(item.id);
			items = items.filter((candidate) => candidate.id !== item.id);
		});
</script>

<div class="flex flex-col gap-8">
	{#each LISTS as { list, title } (list)}
		<section>
			<h2 class="mb-4 text-2xl font-bold">{title}</h2>
			<div class="mb-3 flex flex-col gap-3">
				{#each items.filter((item) => item.list === list) as item (item.id)}
					<HighlightCard highlight={item} onchange={change} onremove={remove} />
				{/each}
			</div>
			<button
				type="button"
				onclick={() => add(list)}
				class="flex items-center gap-1 rounded border border-slate-300 px-3 py-1 text-sm hover:bg-slate-100"
			>
				<PlusIcon class="size-4" />
				New Book
			</button>
		</section>
	{/each}

	{#if error}
		<p role="alert" class="text-xs text-red-700">{error}</p>
	{/if}
</div>
