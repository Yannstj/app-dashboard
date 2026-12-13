<script lang="ts">
	import PlusIcon from 'phosphor-svelte/lib/PlusIcon';
	import TrashIcon from 'phosphor-svelte/lib/TrashIcon';
	import { createRunner } from '#lib/shared/errors.svelte.ts';
	import { onMount } from 'svelte';
	import {
		createPackingItem,
		deletePackingItem,
		fetchPackingItems,
		updatePackingItem
	} from '#lib/travel/api.ts';
	import type { PackingItem } from '#lib/travel/types.ts';
	import HabitCheckbox from '#lib/shared/HabitCheckbox.svelte';

	let items = $state<PackingItem[]>([]);

	const runner = createRunner();
	const run = runner.run;

	onMount(() =>
		run(async () => {
			items = await fetchPackingItems();
		})
	);

	const add = () =>
		run(async () => {
			const { id } = await createPackingItem({ label: '', notes: '' });
			items.push({ id, label: '', notes: '', done: false });
		});

	async function toggle(item: PackingItem, done: boolean) {
		const wasDone = item.done;
		item.done = done;
		await run(async () => {
			try {
				await updatePackingItem(item.id, { label: item.label, notes: item.notes, done });
			} catch (cause) {
				item.done = wasDone;
				throw cause;
			}
		});
	}

	// Saved on blur; the value is stored in the row only after success
	const edit = (item: PackingItem, field: 'label' | 'notes', value: string) => {
		if (value === item[field]) return;
		return run(async () => {
			await updatePackingItem(item.id, {
				label: item.label,
				notes: item.notes,
				done: item.done,
				[field]: value
			});
			item[field] = value;
		});
	};

	const remove = (item: PackingItem) =>
		run(async () => {
			await deletePackingItem(item.id);
			items = items.filter((candidate) => candidate.id !== item.id);
		});

	const cellInput = 'w-full bg-transparent px-2 py-1 outline-none';
</script>

<section>
	<h2 class="mb-4 rounded bg-slate-100 px-2 py-1 text-2xl font-bold">Packing List</h2>
	<table class="mb-3 w-full text-left text-sm">
		<thead>
			<tr class="border-b border-slate-200 text-slate-500">
				<th class="w-10 py-2"><span class="sr-only">Done</span></th>
				<th class="py-2 font-medium">Name</th>
				<th class="py-2 font-medium">Notes</th>
				<th class="w-10 py-2"><span class="sr-only">Delete</span></th>
			</tr>
		</thead>
		<tbody>
			{#each items as item (item.id)}
				<tr class="group border-b border-slate-100">
					<td class="py-1">
						<HabitCheckbox
							checked={item.done}
							label={item.label || 'Unnamed item'}
							onchange={(done) => toggle(item, done)}
						/>
					</td>
					<td>
						<input
							value={item.label}
							maxlength="200"
							aria-label="Item name"
							onchange={(event) => edit(item, 'label', event.currentTarget.value)}
							class={[cellInput, item.done && 'text-slate-400 line-through']}
						/>
					</td>
					<td>
						<input
							value={item.notes}
							maxlength="500"
							aria-label="Notes"
							onchange={(event) => edit(item, 'notes', event.currentTarget.value)}
							class={cellInput}
						/>
					</td>
					<td>
						<button
							type="button"
							onclick={() => remove(item)}
							aria-label={`Delete ${item.label || 'item'}`}
							class="rounded p-1 text-slate-400 opacity-0 group-hover:opacity-100 hover:bg-red-50 hover:text-red-600 focus-visible:opacity-100"
						>
							<TrashIcon class="size-4" />
						</button>
					</td>
				</tr>
			{/each}
		</tbody>
	</table>

	<button
		type="button"
		onclick={add}
		class="flex items-center gap-1 rounded border border-slate-300 px-3 py-1 text-sm hover:bg-slate-100"
	>
		<PlusIcon class="size-4" />
		New Item
	</button>

	{#if runner.error}
		<p role="alert" class="mt-2 text-xs text-red-700">{runner.error}</p>
	{/if}
</section>
