<script lang="ts">
	import { Dialog } from 'bits-ui';
	import XIcon from 'phosphor-svelte/lib/XIcon';
	import { starsOf } from '#lib/rating.ts';
	import type { Media, MediaDraft, MediaKind, WatchStatus } from '#lib/types.ts';
	import { watchStatuses } from '#lib/watch-status.ts';

	type Props = {
		// null : création d'un nouveau titre
		media: Media | null;
		// Type et statut proposés à un nouveau titre ; un titre existant garde son type
		kind: MediaKind;
		status: WatchStatus;
		onsave: (kind: MediaKind, draft: MediaDraft) => void;
		ondelete: () => void;
		onclose: () => void;
	};

	let { media, kind, status, onsave, ondelete, onclose }: Props = $props();

	// Le composant est recréé à chaque ouverture : les valeurs initiales sont voulues
	/* svelte-ignore state_referenced_locally */
	let selectedKind = $state<MediaKind>(media?.kind ?? kind);
	/* svelte-ignore state_referenced_locally */
	let title = $state(media?.title ?? '');
	/* svelte-ignore state_referenced_locally */
	let posterUrl = $state(media?.posterUrl ?? '');
	/* svelte-ignore state_referenced_locally */
	let genre = $state(media?.genre ?? '');
	/* svelte-ignore state_referenced_locally */
	let rating = $state(media?.rating ?? 0);
	/* svelte-ignore state_referenced_locally */
	let selectedStatus = $state<WatchStatus>(media?.status ?? status);
	/* svelte-ignore state_referenced_locally */
	let watchedOn = $state(media?.watchedOn ?? '');
	/* svelte-ignore state_referenced_locally */
	let review = $state(media?.review ?? '');

	function submit(submitEvent: SubmitEvent) {
		submitEvent.preventDefault();
		const trimmedTitle = title.trim();
		if (!trimmedTitle) return;
		onsave(selectedKind, {
			title: trimmedTitle,
			posterUrl: posterUrl.trim(),
			genre: genre.trim(),
			rating,
			status: selectedStatus,
			watchedOn: watchedOn || null,
			review: review.trim()
		});
	}

	const fieldClass = 'w-full rounded-md border border-slate-300 px-3 py-2 text-sm';
</script>

<Dialog.Root open onOpenChange={(open) => !open && onclose()}>
	<Dialog.Portal>
		<Dialog.Overlay class="fixed inset-0 z-50 bg-black/40" />
		<Dialog.Content
			class="fixed top-1/2 left-1/2 z-50 max-h-[90vh] w-full max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl bg-white p-6 shadow-2xl"
		>
			<div class="mb-4 flex items-start justify-between">
				<div>
					<Dialog.Title class="text-lg font-semibold">
						{media ? 'Modifier le titre' : 'Nouveau titre'}
					</Dialog.Title>
					<Dialog.Description class="text-sm text-slate-500">TV/Movies</Dialog.Description>
				</div>
				<Dialog.Close aria-label="Fermer" class="rounded p-1 text-slate-400 hover:bg-slate-100">
					<XIcon class="size-5" />
				</Dialog.Close>
			</div>

			<form onsubmit={submit} class="flex flex-col gap-4">
				<div class="grid grid-cols-[8rem_1fr] gap-3">
					<label class="block text-sm font-medium">
						Type
						<select
							bind:value={selectedKind}
							disabled={media !== null}
							class={[fieldClass, 'mt-1 disabled:bg-slate-100']}
						>
							<option value="tv">Série</option>
							<option value="movie">Film</option>
						</select>
					</label>
					<label class="block text-sm font-medium">
						Titre
						<input bind:value={title} maxlength="200" required class={[fieldClass, 'mt-1']} />
					</label>
				</div>

				<label class="block text-sm font-medium">
					Affiche (adresse web)
					<input
						bind:value={posterUrl}
						type="url"
						maxlength="2000"
						placeholder="https://…"
						class={[fieldClass, 'mt-1']}
					/>
				</label>

				<div class="grid grid-cols-2 gap-3">
					<label class="block text-sm font-medium">
						Statut
						<select bind:value={selectedStatus} class={[fieldClass, 'mt-1']}>
							{#each watchStatuses as option (option.value)}
								<option value={option.value}>{option.label}</option>
							{/each}
						</select>
					</label>
					<label class="block text-sm font-medium">
						Genre
						<input bind:value={genre} maxlength="50" class={[fieldClass, 'mt-1']} />
					</label>
				</div>

				<div class="grid grid-cols-2 gap-3">
					<label class="block text-sm font-medium">
						Note
						<select bind:value={rating} class={[fieldClass, 'mt-1']}>
							<option value={0}>Pas de note</option>
							{#each Array.from({ length: 10 }, (_, index) => index + 1) as halfStars (halfStars)}
								<option value={halfStars}>{starsOf(halfStars)}</option>
							{/each}
						</select>
					</label>
					<label class="block text-sm font-medium">
						Vu le
						<input bind:value={watchedOn} type="date" class={[fieldClass, 'mt-1']} />
					</label>
				</div>

				<label class="block text-sm font-medium">
					Critique
					<textarea
						bind:value={review}
						maxlength="5000"
						rows="4"
						class={[fieldClass, 'mt-1 resize-none']}></textarea>
				</label>

				<div class="flex items-center justify-between">
					{#if media}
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
