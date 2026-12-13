<script lang="ts">
	import { fieldClass } from '#lib/field-class.ts';
	import FormDialog from './FormDialog.svelte';
	import { goalHorizons } from '#lib/goal-horizon.ts';
	import { goalStatuses } from '#lib/goal-status.ts';
	import type { Goal, GoalDraft, GoalHorizon, GoalStatus } from '#lib/types.ts';

	type Props = {
		// null : création d'un nouvel objectif
		goal: Goal | null;
		// Horizon proposé par défaut à un nouvel objectif ; un objectif existant garde le sien
		horizon: GoalHorizon;
		onsave: (draft: GoalDraft) => void;
		ondelete: () => void;
		onclose: () => void;
	};

	let { goal, horizon, onsave, ondelete, onclose }: Props = $props();

	// Le composant est recréé à chaque ouverture : les valeurs initiales sont voulues
	/* svelte-ignore state_referenced_locally */
	let selectedHorizon = $state<GoalHorizon>(goal?.horizon ?? horizon);
	/* svelte-ignore state_referenced_locally */
	let emoji = $state(goal?.emoji ?? '');
	/* svelte-ignore state_referenced_locally */
	let title = $state(goal?.title ?? '');
	/* svelte-ignore state_referenced_locally */
	let imageUrl = $state(goal?.imageUrl ?? '');
	/* svelte-ignore state_referenced_locally */
	let status = $state<GoalStatus>(goal?.status ?? 'not_started');

	function submit(submitEvent: SubmitEvent) {
		submitEvent.preventDefault();
		const trimmedTitle = title.trim();
		if (!trimmedTitle) return;
		onsave({
			horizon: selectedHorizon,
			emoji: emoji.trim(),
			title: trimmedTitle,
			imageUrl: imageUrl.trim(),
			status
		});
	}
</script>

<FormDialog
	title={goal ? 'Modifier l’objectif' : 'Nouvel objectif'}
	onsubmit={submit}
	ondelete={goal ? ondelete : undefined}
	{onclose}
>
	<label class="block text-sm font-medium">
		Horizon
		<select bind:value={selectedHorizon} class={[fieldClass, 'mt-1']}>
			{#each goalHorizons as option (option.value)}
				<option value={option.value}>{option.label}</option>
			{/each}
		</select>
	</label>

	<div class="grid grid-cols-[5rem_1fr] gap-3">
		<label class="block text-sm font-medium">
			Emoji
			<input bind:value={emoji} maxlength="16" class={[fieldClass, 'mt-1 text-center']} />
		</label>
		<label class="block text-sm font-medium">
			Titre
			<input bind:value={title} maxlength="100" required class={[fieldClass, 'mt-1']} />
		</label>
	</div>

	<label class="block text-sm font-medium">
		Image (adresse web)
		<input
			bind:value={imageUrl}
			type="url"
			maxlength="2000"
			placeholder="https://…"
			class={[fieldClass, 'mt-1']}
		/>
	</label>

	<label class="block text-sm font-medium">
		Statut
		<select bind:value={status} class={[fieldClass, 'mt-1']}>
			{#each goalStatuses as option (option.value)}
				<option value={option.value}>{option.label}</option>
			{/each}
		</select>
	</label>
</FormDialog>
