<script lang="ts">
	import { fieldClass } from '#lib/shared/field-class.ts';
	import FormDialog from '#lib/shared/FormDialog.svelte';
	import EntryKindSwitch from '#lib/planner/EntryKindSwitch.svelte';
	import { eventStatuses } from '#lib/planner/event-status.ts';
	import type { CalendarEvent, CalendarEventDraft, EventStatus } from '#lib/planner/types.ts';

	type Props = {
		dateLabel: string;
		// null: creating a new event
		event: CalendarEvent | null;
		onsave: (draft: CalendarEventDraft) => void;
		ondelete: () => void;
		// Absent when editing or when only events exist: the kind of an existing entry cannot change
		onswitch?: () => void;
		onclose: () => void;
	};

	let { dateLabel, event, onsave, ondelete, onswitch, onclose }: Props = $props();

	// The component is recreated on each open: the initial values are intended
	/* svelte-ignore state_referenced_locally */
	let title = $state(event?.title ?? '');
	/* svelte-ignore state_referenced_locally */
	let startTime = $state(event?.startTime ?? '');
	/* svelte-ignore state_referenced_locally */
	let endTime = $state(event?.endTime ?? '');
	/* svelte-ignore state_referenced_locally */
	let status = $state<EventStatus>(event?.status ?? 'planned');
	/* svelte-ignore state_referenced_locally */
	let comment = $state(event?.comment ?? '');

	function submit(submitEvent: SubmitEvent) {
		submitEvent.preventDefault();
		const trimmedTitle = title.trim();
		if (!trimmedTitle || (endTime && endTime < startTime)) return;
		onsave({
			// An end time without start time is dropped: the field is disabled then
			startTime: startTime || null,
			endTime: (startTime && endTime) || null,
			title: trimmedTitle,
			status,
			comment: comment.trim() || null
		});
	}
</script>

<FormDialog
	title={event ? 'Edit event' : 'New event'}
	description={dateLabel}
	onsubmit={submit}
	ondelete={event ? ondelete : undefined}
	{onclose}
>
	{#if onswitch}
		<EntryKindSwitch current="event" {onswitch} />
	{/if}

	<label class="block text-sm font-medium">
		Title
		<input bind:value={title} maxlength="100" required class={[fieldClass, 'mt-1']} />
	</label>

	<div class="grid grid-cols-2 gap-3">
		<label class="block text-sm font-medium">
			Start time
			<input bind:value={startTime} type="time" class={[fieldClass, 'mt-1']} />
		</label>
		<label class="block text-sm font-medium">
			End time
			<input
				bind:value={endTime}
				type="time"
				min={startTime}
				disabled={!startTime}
				class={[fieldClass, 'mt-1 disabled:opacity-50']}
			/>
		</label>
	</div>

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
