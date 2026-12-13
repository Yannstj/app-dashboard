<script lang="ts">
	import { createRunner } from '#lib/shared/errors.svelte.ts';
	import { onMount } from 'svelte';
	import {
		createBucketListItem,
		deleteBucketListItem,
		fetchBucketListItems,
		updateBucketListItem
	} from '#lib/travel/api.ts';
	import type { MasterTodo } from '#lib/shared/types.ts';
	import TaskList from '#lib/shared/TaskList.svelte';

	let items = $state<MasterTodo[]>([]);

	const runner = createRunner();
	const run = runner.run;

	onMount(() =>
		run(async () => {
			items = await fetchBucketListItems();
		})
	);

	const add = () =>
		run(async () => {
			const { id } = await createBucketListItem('');
			items.push({ id, label: '', done: false });
		});

	async function toggle(item: MasterTodo, done: boolean) {
		const wasDone = item.done;
		item.done = done;
		await run(async () => {
			try {
				await updateBucketListItem(item.id, item.label, done);
			} catch (cause) {
				item.done = wasDone;
				throw cause;
			}
		});
	}

	const rename = (item: MasterTodo, label: string) => {
		if (label === item.label) return;
		return run(async () => {
			await updateBucketListItem(item.id, label, item.done);
			item.label = label;
		});
	};

	const remove = (item: MasterTodo) =>
		run(async () => {
			await deleteBucketListItem(item.id);
			items = items.filter((candidate) => candidate.id !== item.id);
		});
</script>

<section>
	<h2 class="mb-4 rounded bg-slate-100 px-2 py-1 text-2xl font-bold">Bucket List</h2>
	<TaskList
		tasks={items}
		onadd={add}
		ontoggle={toggle}
		onrename={rename}
		onremove={remove}
		addLabel="New Destination"
	/>

	{#if runner.error}
		<p role="alert" class="mt-2 text-xs text-red-700">{runner.error}</p>
	{/if}
</section>
