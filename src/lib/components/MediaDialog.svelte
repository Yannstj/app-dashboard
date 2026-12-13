<script lang="ts">
	import { fieldClass } from '#lib/field-class.ts';
	import FormDialog from './FormDialog.svelte';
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
</script>

<FormDialog
	title={media ? 'Modifier le titre' : 'Nouveau titre'}
	description="TV/Movies"
	onsubmit={submit}
	ondelete={media ? ondelete : undefined}
	{onclose}
>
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
		<textarea bind:value={review} maxlength="5000" rows="4" class={[fieldClass, 'mt-1 resize-none']}
		></textarea>
	</label>
</FormDialog>
