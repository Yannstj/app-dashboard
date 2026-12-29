<script lang="ts">
	import { createRunner } from '#lib/shared/errors.svelte.ts';
	import { customImages, removeImage, replaceImage } from '#lib/image/images.svelte.ts';
	import type { ImageKind } from '#lib/image/types.ts';

	type Props = {
		kind: ImageKind;
		title: string;
		hint: string;
		// Shown while no image is uploaded; absent = nothing to show
		defaultSrc?: string;
		previewClass: string;
	};

	let { kind, title, hint, defaultSrc, previewClass }: Props = $props();

	const maxBytes = 5 * 1024 * 1024;
	const accepted = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

	const runner = createRunner();
	let busy = $state(false);
	let input: HTMLInputElement;

	const custom = $derived(kind === 'banner' ? customImages.banner : customImages.profile);
	const preview = $derived(custom ?? defaultSrc);

	async function choose(event: Event) {
		const picker = event.currentTarget as HTMLInputElement;
		const file = picker.files?.[0];
		// The same file can be chosen again after an error
		picker.value = '';
		if (!file) return;
		// The server checks again (the real format and the size): this only spares a useless upload
		if (!accepted.includes(file.type)) {
			runner.error = 'Choose a JPEG, PNG, WebP or AVIF image';
			return;
		}
		if (file.size > maxBytes) {
			runner.error = 'The image must not exceed 5 MB';
			return;
		}
		await act(() => replaceImage(kind, file));
	}

	async function act(action: () => Promise<void>) {
		busy = true;
		await runner.run(action);
		busy = false;
	}

	const buttonClass =
		'rounded-lg border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-50 disabled:opacity-50';
</script>

<section class="rounded-lg border border-slate-200 p-5">
	<h2 class="text-lg font-bold">{title}</h2>
	<p class="mt-1 text-sm text-slate-500">{hint}</p>

	<div class="mt-4 overflow-hidden rounded bg-slate-100 {previewClass}">
		{#if preview}
			<img src={preview} alt="Current {title.toLowerCase()}" class="size-full object-cover" />
		{:else}
			<span class="flex size-full items-center justify-center text-sm text-slate-400">
				Default image
			</span>
		{/if}
	</div>

	<div class="mt-4 flex gap-2">
		<input
			bind:this={input}
			type="file"
			accept={accepted.join(',')}
			onchange={choose}
			class="hidden"
			aria-label="{title} file"
		/>
		<button type="button" disabled={busy} onclick={() => input.click()} class={buttonClass}>
			{busy ? 'Uploading…' : 'Upload an image'}
		</button>
		{#if custom}
			<button
				type="button"
				disabled={busy}
				onclick={() => act(() => removeImage(kind))}
				class={buttonClass}
			>
				Reset to default
			</button>
		{/if}
	</div>

	{#if runner.error}
		<p role="alert" class="mt-3 text-sm text-red-700">{runner.error}</p>
	{/if}
</section>
