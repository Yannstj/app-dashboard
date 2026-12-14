<script lang="ts">
	import { fieldClass } from '#lib/shared/field-class.ts';
	import { todayIso } from '#lib/shared/dates.ts';
	import { tripTags } from '#lib/travel/trip-tag.ts';
	import type { Trip, TripDraft, TripTag } from '#lib/travel/types.ts';
	import FormDialog from '#lib/shared/FormDialog.svelte';

	type Props = {
		// null: creating a new trip
		trip: Trip | null;
		onsave: (draft: TripDraft) => void;
		ondelete: () => void;
		onclose: () => void;
		error: string | null;
	};

	let { trip, onsave, ondelete, onclose, error }: Props = $props();

	// The component is recreated on each open: the initial values are intended
	/* svelte-ignore state_referenced_locally */
	let title = $state(trip?.title ?? '');
	/* svelte-ignore state_referenced_locally */
	let imageUrl = $state(trip?.imageUrl ?? '');
	/* svelte-ignore state_referenced_locally */
	let startDate = $state(trip?.startDate ?? todayIso());
	/* svelte-ignore state_referenced_locally */
	let endDate = $state(trip?.endDate ?? todayIso());
	/* svelte-ignore state_referenced_locally */
	let tag = $state<TripTag>(trip?.tag ?? 'family');

	function submit(submitEvent: SubmitEvent) {
		submitEvent.preventDefault();
		const trimmedTitle = title.trim();
		if (!trimmedTitle || !startDate || endDate < startDate) return;
		onsave({ title: trimmedTitle, imageUrl: imageUrl.trim(), startDate, endDate, tag });
	}
</script>

<FormDialog
	title={trip ? 'Edit trip' : 'New trip'}
	onsubmit={submit}
	ondelete={trip ? ondelete : undefined}
	{onclose}
	{error}
>
	<label class="block text-sm font-medium">
		Title
		<input bind:value={title} maxlength="100" required class={[fieldClass, 'mt-1']} />
	</label>

	<label class="block text-sm font-medium">
		Image (web address)
		<input
			bind:value={imageUrl}
			type="url"
			maxlength="2000"
			placeholder="https://…"
			class={[fieldClass, 'mt-1']}
		/>
	</label>

	<div class="grid grid-cols-2 gap-3">
		<label class="block text-sm font-medium">
			Start
			<input bind:value={startDate} type="date" required class={[fieldClass, 'mt-1']} />
		</label>
		<label class="block text-sm font-medium">
			End
			<input
				bind:value={endDate}
				type="date"
				min={startDate}
				required
				class={[fieldClass, 'mt-1']}
			/>
		</label>
	</div>

	<label class="block text-sm font-medium">
		Tag
		<select bind:value={tag} class={[fieldClass, 'mt-1']}>
			{#each tripTags as option (option.value)}
				<option value={option.value}>{option.label}</option>
			{/each}
		</select>
	</label>
</FormDialog>
