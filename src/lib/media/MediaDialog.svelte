<script lang="ts">
	import { fieldClass } from '#lib/shared/field-class.ts';
	import FormDialog from '#lib/shared/FormDialog.svelte';
	import { todayIso } from '#lib/shared/dates.ts';
	import { starsOf } from '#lib/shared/rating.ts';
	import type { Media, MediaDraft, MediaKind, WatchStatus } from '#lib/media/types.ts';
	import { watchStatuses } from '#lib/media/watch-status.ts';

	type Props = {
		// null: creating a new title
		media: Media | null;
		// Type and status offered for a new title; an existing title keeps its type
		kind: MediaKind;
		status: WatchStatus;
		onsave: (kind: MediaKind, draft: MediaDraft) => void;
		ondelete: () => void;
		onclose: () => void;
		error: string | null;
	};

	let { media, kind, status, onsave, ondelete, onclose, error }: Props = $props();

	// The component is recreated on each open: the initial values are intended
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
			// The API rejects a watched title without a date
			watchedOn: watchedOn || (selectedStatus === 'watched' ? todayIso() : null),
			review: review.trim()
		});
	}
</script>

<FormDialog
	title={media ? 'Edit title' : 'New title'}
	description="TV/Movies"
	onsubmit={submit}
	ondelete={media ? ondelete : undefined}
	{onclose}
	{error}
>
	<div class="grid grid-cols-[8rem_1fr] gap-3">
		<label class="block text-sm font-medium">
			Type
			<select
				bind:value={selectedKind}
				disabled={media !== null}
				class={[fieldClass, 'mt-1 disabled:bg-slate-100']}
			>
				<option value="tv">TV show</option>
				<option value="movie">Movie</option>
			</select>
		</label>
		<label class="block text-sm font-medium">
			Title
			<input bind:value={title} maxlength="200" required class={[fieldClass, 'mt-1']} />
		</label>
	</div>

	<label class="block text-sm font-medium">
		Poster (web address)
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
			Status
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
			Rating
			<select bind:value={rating} class={[fieldClass, 'mt-1']}>
				<option value={0}>No rating</option>
				{#each Array.from({ length: 10 }, (_, index) => index + 1) as halfStars (halfStars)}
					<option value={halfStars}>{starsOf(halfStars)}</option>
				{/each}
			</select>
		</label>
		<label class="block text-sm font-medium">
			Watched on
			<input bind:value={watchedOn} type="date" class={[fieldClass, 'mt-1']} />
		</label>
	</div>

	<label class="block text-sm font-medium">
		Review
		<textarea bind:value={review} maxlength="5000" rows="4" class={[fieldClass, 'mt-1 resize-none']}
		></textarea>
	</label>
</FormDialog>
