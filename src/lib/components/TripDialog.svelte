<script lang="ts">
	import { fieldClass } from '#lib/field-class.ts';
	import { todayIso } from '#lib/dates.ts';
	import { tripTags } from '#lib/trip-tag.ts';
	import type { Trip, TripDraft, TripTag } from '#lib/types.ts';
	import FormDialog from './FormDialog.svelte';

	type Props = {
		// null : création d'un nouveau voyage
		trip: Trip | null;
		onsave: (draft: TripDraft) => void;
		ondelete: () => void;
		onclose: () => void;
	};

	let { trip, onsave, ondelete, onclose }: Props = $props();

	// Le composant est recréé à chaque ouverture : les valeurs initiales sont voulues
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
