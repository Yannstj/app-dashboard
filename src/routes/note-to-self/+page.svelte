<script lang="ts">
	import { onMount } from 'svelte';
	import { fetchNoteToSelf, saveNoteToSelf } from '#lib/api.ts';
	import PageBanner from '#lib/components/PageBanner.svelte';

	const AUTOSAVE_DELAY_MS = 1000;

	type SaveStatus = 'saved' | 'pending' | 'error';

	// null tant que la note n'est pas chargée : empêche d'écraser la note existante par un texte vide
	let content = $state<string | null>(null);
	let status = $state<SaveStatus>('saved');
	let error = $state<string | null>(null);
	let lastSaved = '';

	const messageOf = (cause: unknown) => (cause instanceof Error ? cause.message : String(cause));

	onMount(async () => {
		try {
			content = await fetchNoteToSelf();
			lastSaved = content;
		} catch (cause) {
			error = messageOf(cause);
		}
	});

	async function save() {
		if (content === null || content === lastSaved) return;
		const saving = content;
		try {
			await saveNoteToSelf(saving);
			lastSaved = saving;
			status = content === saving ? 'saved' : 'pending';
			error = null;
		} catch (cause) {
			status = 'error';
			error = messageOf(cause);
		}
	}

	// Enregistre 1 s après la dernière frappe ; l'effet est relancé (et le minuteur annulé) à chaque modification
	$effect(() => {
		if (content === null || content === lastSaved) return;
		status = 'pending';
		const timer = setTimeout(save, AUTOSAVE_DELAY_MS);
		return () => clearTimeout(timer);
	});

	const statusLabel = $derived(
		status === 'saved' ? 'Sauvegardé' : status === 'pending' ? 'Enregistrement…' : 'Échec'
	);
</script>

<PageBanner title="Note to Self" />

<div class="mx-auto max-w-3xl px-6 py-10">
	{#if content !== null}
		<div class="mb-2 text-right text-xs text-slate-400" aria-live="polite">{statusLabel}</div>
		<textarea
			bind:value={content}
			onblur={save}
			maxlength="10000"
			placeholder="What is your why...."
			aria-label="Note to self"
			class="min-h-[50vh] w-full resize-none bg-transparent text-lg leading-relaxed outline-none placeholder:text-slate-300"
		></textarea>
	{/if}

	{#if error}
		<p role="alert" class="mt-4 text-sm text-red-700">{error}</p>
	{/if}
</div>
