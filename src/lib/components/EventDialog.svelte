<script lang="ts">
	import { Dialog } from 'bits-ui';
	import XIcon from 'phosphor-svelte/lib/XIcon';
	import { eventStatuses } from '#lib/event-status.ts';
	import type { CalendarEvent, CalendarEventDraft, EventStatus } from '#lib/types.ts';

	type Props = {
		dateLabel: string;
		// null : création d'un nouvel événement
		event: CalendarEvent | null;
		onsave: (draft: CalendarEventDraft) => void;
		ondelete: () => void;
		onclose: () => void;
	};

	let { dateLabel, event, onsave, ondelete, onclose }: Props = $props();

	// Le composant est recréé à chaque ouverture : les valeurs initiales sont voulues
	/* svelte-ignore state_referenced_locally */
	let title = $state(event?.title ?? '');
	/* svelte-ignore state_referenced_locally */
	let status = $state<EventStatus>(event?.status ?? 'planned');
	/* svelte-ignore state_referenced_locally */
	let comment = $state(event?.comment ?? '');

	function submit(submitEvent: SubmitEvent) {
		submitEvent.preventDefault();
		const trimmedTitle = title.trim();
		if (!trimmedTitle) return;
		onsave({ title: trimmedTitle, status, comment: comment.trim() || null });
	}

	const fieldClass = 'w-full rounded-md border border-slate-300 px-3 py-2 text-sm';
</script>

<Dialog.Root open onOpenChange={(open) => !open && onclose()}>
	<Dialog.Portal>
		<Dialog.Overlay class="fixed inset-0 z-50 bg-black/40" />
		<Dialog.Content
			class="fixed top-1/2 left-1/2 z-50 w-full max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-xl bg-white p-6 shadow-2xl"
		>
			<div class="mb-4 flex items-start justify-between">
				<div>
					<Dialog.Title class="text-lg font-semibold">
						{event ? 'Modifier l’événement' : 'Nouvel événement'}
					</Dialog.Title>
					<Dialog.Description class="text-sm text-slate-500">{dateLabel}</Dialog.Description>
				</div>
				<Dialog.Close aria-label="Fermer" class="rounded p-1 text-slate-400 hover:bg-slate-100">
					<XIcon class="size-5" />
				</Dialog.Close>
			</div>

			<form onsubmit={submit} class="flex flex-col gap-4">
				<label class="block text-sm font-medium">
					Titre
					<input bind:value={title} maxlength="100" required class={[fieldClass, 'mt-1']} />
				</label>

				<label class="block text-sm font-medium">
					Statut
					<select bind:value={status} class={[fieldClass, 'mt-1']}>
						{#each eventStatuses as option (option.value)}
							<option value={option.value}>{option.label}</option>
						{/each}
					</select>
				</label>

				<label class="block text-sm font-medium">
					Commentaire
					<textarea bind:value={comment} rows="3" class={[fieldClass, 'mt-1 resize-none']}
					></textarea>
				</label>

				<div class="flex items-center justify-between">
					{#if event}
						<button
							type="button"
							onclick={ondelete}
							class="rounded px-3 py-2 text-sm text-red-600 hover:bg-red-50"
						>
							Supprimer
						</button>
					{:else}
						<span></span>
					{/if}
					<button
						type="submit"
						class="rounded-md bg-emerald-600 px-4 py-2 text-sm text-white hover:bg-emerald-700"
					>
						Enregistrer
					</button>
				</div>
			</form>
		</Dialog.Content>
	</Dialog.Portal>
</Dialog.Root>
