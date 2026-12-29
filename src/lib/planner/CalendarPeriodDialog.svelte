<script lang="ts">
	import { fieldClass } from '#lib/shared/field-class.ts';
	import FormDialog from '#lib/shared/FormDialog.svelte';
	import EntryKindSwitch from '#lib/planner/EntryKindSwitch.svelte';
	import { periodColors } from '#lib/planner/period-color.ts';
	import type { CalendarPeriod, CalendarPeriodDraft, PeriodColor } from '#lib/planner/types.ts';

	type Props = {
		// null: creating a new period
		period: CalendarPeriod | null;
		// First day proposed for a new period
		defaultDate: string;
		onsave: (draft: CalendarPeriodDraft) => void;
		ondelete: () => void;
		// Absent when editing: the kind of an existing entry cannot change
		onswitch?: () => void;
		onclose: () => void;
	};

	let { period, defaultDate, onsave, ondelete, onswitch, onclose }: Props = $props();

	// The component is recreated on each open: the initial values are intended
	/* svelte-ignore state_referenced_locally */
	let label = $state(period?.label ?? '');
	/* svelte-ignore state_referenced_locally */
	let color = $state<PeriodColor>(period?.color ?? 'pink');
	/* svelte-ignore state_referenced_locally */
	let startDate = $state(period?.startDate ?? defaultDate);
	/* svelte-ignore state_referenced_locally */
	let endDate = $state(period?.endDate ?? defaultDate);

	function submit(submitEvent: SubmitEvent) {
		submitEvent.preventDefault();
		const trimmedLabel = label.trim();
		if (!trimmedLabel || !startDate || endDate < startDate) return;
		onsave({ label: trimmedLabel, color, startDate, endDate });
	}
</script>

<FormDialog
	title={period ? 'Edit period' : 'New period'}
	onsubmit={submit}
	ondelete={period ? ondelete : undefined}
	{onclose}
>
	{#if onswitch}
		<EntryKindSwitch current="period" {onswitch} />
	{/if}

	<label class="block text-sm font-medium">
		Label
		<input
			bind:value={label}
			maxlength="50"
			required
			placeholder="Holidays, Work, Course…"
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

	<fieldset>
		<legend class="text-sm font-medium">Color</legend>
		<div class="mt-2 flex gap-3">
			{#each periodColors as option (option.value)}
				<label class="cursor-pointer">
					<input type="radio" bind:group={color} value={option.value} class="peer sr-only" />
					<span
						class={[
							'block size-8 rounded-full ring-offset-2 ring-offset-surface peer-checked:ring-2 peer-checked:ring-slate-600 peer-focus-visible:ring-2',
							option.dotClass
						]}
						title={option.label}
					></span>
					<span class="sr-only">{option.label}</span>
				</label>
			{/each}
		</div>
	</fieldset>
</FormDialog>
