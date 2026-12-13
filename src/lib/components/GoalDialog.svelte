<script lang="ts">
	import { Dialog } from 'bits-ui';
	import XIcon from 'phosphor-svelte/lib/XIcon';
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
						{goal ? 'Modifier l’objectif' : 'Nouvel objectif'}
					</Dialog.Title>
				</div>
				<Dialog.Close aria-label="Fermer" class="rounded p-1 text-slate-400 hover:bg-slate-100">
					<XIcon class="size-5" />
				</Dialog.Close>
			</div>

			<form onsubmit={submit} class="flex flex-col gap-4">
				<label class="block text-sm font-medium">
					Horizon
					<select bind:value={selectedHorizon} class={[fieldClass, 'mt-1']}>
						<option value="short_term">Short-Term Goals</option>
						<option value="long_term">Long-Term Goals</option>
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

				<div class="flex items-center justify-between">
					{#if goal}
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
