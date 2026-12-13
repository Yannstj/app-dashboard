<script lang="ts">
	import { fieldClass } from '#lib/shared/field-class.ts';
	import FormDialog from '#lib/shared/FormDialog.svelte';
	import { eventStatuses } from '#lib/planner/event-status.ts';
	import type { CalendarEvent, CalendarEventDraft, EventStatus } from '#lib/planner/types.ts';

	type Props = {
		dateLabel: string;
		// null: creating a new event
		event: CalendarEvent | null;
		onsave: (draft: CalendarEventDraft) => void;
		ondelete: () => void;
		onclose: () => void;
	};

	let { dateLabel, event, onsave, ondelete, onclose }: Props = $props();

	// The component is recreated on each open: the initial values are intended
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
	title={event ? 'Edit event' : 'New event'}
	description={dateLabel}
	onsubmit={submit}
	ondelete={event ? ondelete : undefined}
	{onclose}
>
	<label class="block text-sm font-medium">
		Title
		<input bind:value={title} maxlength="100" required class={[fieldClass, 'mt-1']} />
	</label>

	<label class="block text-sm font-medium">
		Status
		<select bind:value={status} class={[fieldClass, 'mt-1']}>
			{#each eventStatuses as option (option.value)}
				<option value={option.value}>{option.label}</option>
			{/each}
		</select>
	</label>

	<label class="block text-sm font-medium">
		Comment
		<textarea bind:value={comment} rows="3" class={[fieldClass, 'mt-1 resize-none']}></textarea>
	</label>
</FormDialog>
