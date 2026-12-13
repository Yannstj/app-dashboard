<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import ArrowLeftIcon from 'phosphor-svelte/lib/ArrowLeftIcon';
	import TrashIcon from 'phosphor-svelte/lib/TrashIcon';
	import { deleteJournalEntry, fetchJournalEntry, saveJournalEntry } from '#lib/api.ts';
	import ConfirmDeleteDialog from '#lib/components/ConfirmDeleteDialog.svelte';
	import type { JournalEntry } from '#lib/types.ts';

	const AUTOSAVE_DELAY_MS = 1000;

	type SaveStatus = 'saved' | 'pending' | 'error';

	const entryId = page.params.id!;

	let entry = $state<JournalEntry | null>(null);
	let status = $state<SaveStatus>('saved');
	let error = $state<string | null>(null);
	let confirmingDelete = $state(false);
	// Ce qui est déjà enregistré : sert à ne pas réécrire une page qui n'a pas changé
	let lastSaved = '';

	const messageOf = (cause: unknown) => (cause instanceof Error ? cause.message : String(cause));
	const snapshot = () => JSON.stringify([entry?.title, entry?.content]);

	onMount(async () => {
		try {
			entry = await fetchJournalEntry(entryId);
			lastSaved = snapshot();
		} catch (cause) {
			error = messageOf(cause);
		}
	});

	async function save() {
		if (!entry || snapshot() === lastSaved) return;
		const saving = snapshot();
		try {
			await saveJournalEntry(entryId, entry.title, entry.content);
			lastSaved = saving;
			status = snapshot() === saving ? 'saved' : 'pending';
			error = null;
		} catch (cause) {
			status = 'error';
			error = messageOf(cause);
		}
	}

	// Enregistre 1 s après la dernière frappe ; l'effet est relancé (et le minuteur annulé) à chaque modification
	$effect(() => {
		const current = snapshot();
		if (!entry || current === lastSaved) return;
		status = 'pending';
		const timer = setTimeout(save, AUTOSAVE_DELAY_MS);
		return () => clearTimeout(timer);
	});

	async function remove() {
		try {
			await deleteJournalEntry(entryId);
			await goto(resolve('/journal'));
		} catch (cause) {
			error = messageOf(cause);
		}
	}

	const statusLabel = $derived(
		status === 'saved' ? 'Sauvegardé' : status === 'pending' ? 'Enregistrement…' : 'Échec'
	);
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
				<span class="text-xs text-slate-400" aria-live="polite">{statusLabel}</span>
				<button
					type="button"
					onclick={() => (confirmingDelete = true)}
					aria-label="Supprimer la page"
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
			onblur={save}
			maxlength="200"
			placeholder="Nouvelle page"
			aria-label="Titre de la page"
			class="mb-6 w-full bg-transparent text-4xl font-bold outline-none placeholder:text-slate-300"
		/>
		<textarea
			bind:value={entry.content}
			onblur={save}
			maxlength="100000"
			placeholder="Écris ici..."
			aria-label="Texte de la page"
			class="min-h-[60vh] w-full resize-none bg-transparent leading-relaxed outline-none placeholder:text-slate-300"
		></textarea>
	{/if}

	{#if error}
		<p role="alert" class="mt-4 text-sm text-red-700">{error}</p>
	{/if}
</div>

<ConfirmDeleteDialog
	bind:open={confirmingDelete}
	title={`Supprimer « ${entry?.title || 'Nouvelle page'} » ?`}
	description="La page et son texte seront supprimés définitivement."
	onconfirm={remove}
/>
