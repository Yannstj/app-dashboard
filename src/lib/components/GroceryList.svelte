<script lang="ts">
	import { onMount } from 'svelte';
	import {
		createGroceryItem,
		deleteGroceryItem,
		fetchGroceryItems,
		updateGroceryItem
	} from '#lib/api.ts';
	import type { GroceryCategory, GroceryItem } from '#lib/types.ts';
	import TaskList from './TaskList.svelte';

	const CATEGORIES: { category: GroceryCategory; emoji: string; title: string }[] = [
		{ category: 'produce', emoji: '🍓', title: 'Produce' },
		{ category: 'meat_seafood', emoji: '🍗', title: 'Meat & Seafood' },
		{ category: 'bread_bakery', emoji: '🍞', title: 'Bread & Bakery' },
		{ category: 'snacks', emoji: '🥝', title: 'Snacks' },
		{ category: 'frozen_foods', emoji: '🍕', title: 'Frozen Foods' },
		{ category: 'grains_rice_pasta', emoji: '🍚', title: 'Grains, Rice, Pasta' },
		{ category: 'drinks', emoji: '☕', title: 'Drinks' },
		{
			category: 'sauces_dressing_condiments',
			emoji: '🥫',
			title: 'Sauces, Dressing, Condiments'
		},
		{ category: 'misc', emoji: '🧴', title: 'Misc.' }
	];

	let items = $state<GroceryItem[]>([]);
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
			items = await fetchGroceryItems();
		})
	);

	const add = (category: GroceryCategory) =>
		run(async () => {
			const { id } = await createGroceryItem(category, '');
			items.push({ id, category, label: '', done: false });
		});

	async function toggle(item: GroceryItem, done: boolean) {
		item.done = done;
		await run(async () => {
			try {
				await updateGroceryItem(item.id, item.label, done);
			} catch (cause) {
				item.done = !done;
				throw cause;
			}
		});
	}

	const rename = (item: GroceryItem, label: string) => {
		if (label === item.label) return;
		return run(async () => {
			await updateGroceryItem(item.id, label, item.done);
			item.label = label;
		});
	};

	const remove = (item: GroceryItem) =>
		run(async () => {
			await deleteGroceryItem(item.id);
			items = items.filter((candidate) => candidate.id !== item.id);
		});
</script>

<section>
	<h2 class="mb-4 rounded bg-slate-100 px-2 py-1 text-2xl font-bold">Groceries</h2>
	<div class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
		{#each CATEGORIES as { category, emoji, title } (category)}
			<div class="rounded-lg border border-slate-200 p-4">
				<h3 class="mb-3 font-semibold">{emoji} {title}</h3>
				<TaskList
					tasks={items.filter((item) => item.category === category)}
					onadd={() => add(category)}
					ontoggle={toggle}
					onrename={rename}
					onremove={remove}
					addLabel="New Item"
				/>
			</div>
		{/each}
	</div>

	{#if error}
		<p role="alert" class="mt-2 text-xs text-red-700">{error}</p>
	{/if}
</section>
