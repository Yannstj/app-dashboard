<script lang="ts">
	import { createRunner } from '#lib/shared/errors.svelte.ts';
	import { onMount } from 'svelte';
	import PlusIcon from 'phosphor-svelte/lib/PlusIcon';
	import TrashIcon from 'phosphor-svelte/lib/TrashIcon';
	import {
		addVisionBoardImage,
		fetchVisionBoardImages,
		removeVisionBoardImage
	} from '#lib/goal/api.ts';
	import type { VisionBoardImage } from '#lib/goal/types.ts';

	let images = $state<VisionBoardImage[]>([]);
	let newImageUrl = $state('');

	const runner = createRunner();
	const run = runner.run;

	onMount(() =>
		run(async () => {
			images = await fetchVisionBoardImages();
		})
	);

	async function add(submitEvent: SubmitEvent) {
		submitEvent.preventDefault();
		const imageUrl = newImageUrl.trim();
		if (!imageUrl) return;
		await run(async () => {
			await addVisionBoardImage(imageUrl);
			images = await fetchVisionBoardImages();
			newImageUrl = '';
		});
	}

	async function remove(image: VisionBoardImage) {
		await run(async () => {
			await removeVisionBoardImage(image.id);
			images = images.filter((candidate) => candidate.id !== image.id);
		});
	}
</script>

<section>
	<h3 class="mb-3 text-xl font-semibold">Vision Boards</h3>
	<ul class="grid gap-4 md:grid-cols-2">
		{#each images as image (image.id)}
			<li class="group relative min-h-24 overflow-hidden rounded-lg bg-slate-100">
				<img src={image.imageUrl} alt="" class="w-full object-cover" />
				<button
					type="button"
					onclick={() => remove(image)}
					aria-label="Remove image"
					class="absolute top-2 right-2 rounded bg-surface/90 p-1.5 text-slate-600 opacity-0 group-focus-within:opacity-100 group-hover:opacity-100 hover:text-red-600"
				>
					<TrashIcon class="size-4" />
				</button>
			</li>
		{/each}
	</ul>

	<form onsubmit={add} class="mt-3 flex gap-2">
		<input
			bind:value={newImageUrl}
			type="url"
			maxlength="2000"
			placeholder="Image address (https://…)"
			aria-label="Image address to add"
			class="w-full max-w-md rounded-md border border-slate-300 px-3 py-2 text-sm"
		/>
		<button
			type="submit"
			class="flex items-center gap-1 rounded border border-slate-300 px-3 py-1 text-sm hover:bg-slate-100"
		>
			<PlusIcon class="size-4" />
			Add
		</button>
	</form>

	{#if runner.error}
		<p role="alert" class="mt-2 text-sm text-red-700">{runner.error}</p>
	{/if}
</section>
