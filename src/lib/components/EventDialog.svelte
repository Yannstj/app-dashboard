<script lang="ts">
	import { fieldClass } from '#lib/field-class.ts';
	import FormDialog from './FormDialog.svelte';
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
</script>

<FormDialog
	title={event ? 'Modifier l’événement' : 'Nouvel événement'}
	description={dateLabel}
	onsubmit={submit}
	ondelete={event ? ondelete : undefined}
	{onclose}
>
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
		<textarea bind:value={comment} rows="3" class={[fieldClass, 'mt-1 resize-none']}></textarea>
	</label>
</FormDialog>
