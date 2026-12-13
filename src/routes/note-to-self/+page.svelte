<script lang="ts">
	import { createAutosave } from '#lib/shared/autosave.svelte.ts';
	import { messageOf } from '#lib/shared/errors.svelte.ts';
	import { onMount } from 'svelte';
	import { fetchNoteToSelf, saveNoteToSelf } from '#lib/journal/api.ts';
	import PageBanner from '#lib/layout/PageBanner.svelte';

	// null until the note is loaded: prevents overwriting the existing note with empty text
	let content = $state<string | null>(null);
	let error = $state<string | null>(null);

	const autosave = createAutosave(
		() => content,
		() => saveNoteToSelf(content!)
	);

	onMount(async () => {
		try {
			content = await fetchNoteToSelf();
			autosave.markLoaded();
		} catch (cause) {
			error = messageOf(cause);
		}
	});
</script>

<PageBanner title="Note to Self" />

<div class="mx-auto max-w-3xl px-6 py-10">
	{#if content !== null}
		<div class="mb-2 text-right text-xs text-slate-400" aria-live="polite">{autosave.label}</div>
		<textarea
			bind:value={content}
			onblur={autosave.save}
			maxlength="10000"
			placeholder="What is your why...."
			aria-label="Note to self"
			class="min-h-[50vh] w-full resize-none bg-transparent text-lg leading-relaxed outline-none placeholder:text-slate-300"
		></textarea>
	{/if}

	{#if error ?? autosave.error}
		<p role="alert" class="mt-4 text-sm text-red-700">{error ?? autosave.error}</p>
	{/if}
</div>
