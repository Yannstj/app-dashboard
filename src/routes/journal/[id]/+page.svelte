<script lang="ts">
	import { createAutosave } from '#lib/shared/autosave.svelte.ts';
	import { messageOf } from '#lib/shared/errors.svelte.ts';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import ArrowLeftIcon from 'phosphor-svelte/lib/ArrowLeftIcon';
	import TrashIcon from 'phosphor-svelte/lib/TrashIcon';
	import { deleteJournalEntry, fetchJournalEntry, saveJournalEntry } from '#lib/journal/api.ts';
	import ConfirmDeleteDialog from '#lib/shared/ConfirmDeleteDialog.svelte';
	import type { JournalEntry } from '#lib/journal/types.ts';

	const entryId = page.params.id!;

	let entry = $state<JournalEntry | null>(null);
	let error = $state<string | null>(null);
	let confirmingDelete = $state(false);

	const autosave = createAutosave(
		() => (entry ? JSON.stringify([entry.title, entry.content]) : null),
		() => saveJournalEntry(entryId, entry!.title, entry!.content)
	);

	onMount(async () => {
		try {
			entry = await fetchJournalEntry(entryId);
			autosave.markLoaded();
		} catch (cause) {
			error = messageOf(cause);
		}
	});

	async function remove() {
		autosave.pause();
		try {
			await deleteJournalEntry(entryId);
			await goto(resolve('/journal'));
		} catch (cause) {
			autosave.resume();
			void autosave.save();
			error = messageOf(cause);
		}
	}
</script>

<div class="mx-auto max-w-3xl px-6 py-10">
	<div class="mb-6 flex items-center justify-between">
		<a
			href={resolve('/journal')}
			class="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800"
		>
			<ArrowLeftIcon class="size-4" />
			Journal
		</a>
		{#if entry}
			<div class="flex items-center gap-4">
				<span class="text-xs text-slate-400" aria-live="polite">{autosave.label}</span>
				<button
					type="button"
					onclick={() => (confirmingDelete = true)}
					aria-label="Delete page"
					class="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
				>
					<TrashIcon class="size-5" />
				</button>
			</div>
		{/if}
	</div>

	{#if entry}
		<input
			bind:value={entry.title}
			onblur={autosave.save}
			maxlength="200"
			placeholder="New page"
			aria-label="Page title"
			class="mb-6 w-full bg-transparent text-4xl font-bold outline-none placeholder:text-slate-300"
		/>
		<textarea
			bind:value={entry.content}
			onblur={autosave.save}
			maxlength="100000"
			placeholder="Write here..."
			aria-label="Page text"
			class="min-h-[60vh] w-full resize-none bg-transparent leading-relaxed outline-none placeholder:text-slate-300"
		></textarea>
	{/if}

	{#if error ?? autosave.error}
		<p role="alert" class="mt-4 text-sm text-red-700">{error ?? autosave.error}</p>
	{/if}
</div>

<ConfirmDeleteDialog
	bind:open={confirmingDelete}
	title={`Delete “${entry?.title || 'New page'}”?`}
	description="The page and its text will be permanently deleted."
	onconfirm={remove}
/>
