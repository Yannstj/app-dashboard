<script lang="ts">
	import { createRunner } from '#lib/shared/errors.svelte.ts';
	import { onMount } from 'svelte';
	import {
		createGroceryItem,
		deleteGroceryItem,
		fetchGroceryItems,
		updateGroceryItem
	} from '#lib/food/api.ts';
	import type { GroceryCategory, GroceryItem } from '#lib/food/types.ts';
	import TaskList from '#lib/shared/TaskList.svelte';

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

	const runner = createRunner();
	const run = runner.run;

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
		const wasDone = item.done;
		item.done = done;
		await run(async () => {
			try {
				await updateGroceryItem(item.id, item.label, done);
			} catch (cause) {
				item.done = wasDone;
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

	{#if runner.error}
		<p role="alert" class="mt-2 text-xs text-red-700">{runner.error}</p>
	{/if}
</section>
