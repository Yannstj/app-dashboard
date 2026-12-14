<script lang="ts">
	import { fieldClass } from '#lib/shared/field-class.ts';
	import FormDialog from '#lib/shared/FormDialog.svelte';
	import type { Book, BookDraft } from '#lib/media/types.ts';

	type Props = {
		// null: creating a new book
		book: Book | null;
		onsave: (draft: BookDraft) => void;
		ondelete: () => void;
		onclose: () => void;
		error: string | null;
	};

	let { book, onsave, ondelete, onclose, error }: Props = $props();

	// The component is recreated on each open: the initial values are intended
	/* svelte-ignore state_referenced_locally */
	let title = $state(book?.title ?? '');
	/* svelte-ignore state_referenced_locally */
	let author = $state(book?.author ?? '');
	/* svelte-ignore state_referenced_locally */
	let coverUrl = $state(book?.coverUrl ?? '');
	/* svelte-ignore state_referenced_locally */
	let genre = $state(book?.genre ?? '');
	/* svelte-ignore state_referenced_locally */
	let rating = $state(book?.rating ?? 0);
	/* svelte-ignore state_referenced_locally */
	let finishedOn = $state(book?.finishedOn ?? '');
	/* svelte-ignore state_referenced_locally */
	let review = $state(book?.review ?? '');

	function submit(submitEvent: SubmitEvent) {
		submitEvent.preventDefault();
		const trimmedTitle = title.trim();
		if (!trimmedTitle) return;
		onsave({
			title: trimmedTitle,
			author: author.trim(),
			coverUrl: coverUrl.trim(),
			genre: genre.trim(),
			rating,
			finishedOn: finishedOn || null,
			review: review.trim()
		});
	}
</script>

<FormDialog
	title={book ? 'Edit book' : 'New book'}
	description="Book Reviews"
	onsubmit={submit}
	ondelete={book ? ondelete : undefined}
	{onclose}
	{error}
>
	<label class="block text-sm font-medium">
		Title
		<input bind:value={title} maxlength="200" required class={[fieldClass, 'mt-1']} />
	</label>

	<div class="grid grid-cols-2 gap-3">
		<label class="block text-sm font-medium">
			Author
			<input bind:value={author} maxlength="100" class={[fieldClass, 'mt-1']} />
		</label>
		<label class="block text-sm font-medium">
			Genre
			<input bind:value={genre} maxlength="50" class={[fieldClass, 'mt-1']} />
		</label>
	</div>

	<label class="block text-sm font-medium">
		Cover (web address)
		<input
			bind:value={coverUrl}
			type="url"
			maxlength="2000"
			placeholder="https://…"
			class={[fieldClass, 'mt-1']}
		/>
	</label>

	<div class="grid grid-cols-2 gap-3">
		<label class="block text-sm font-medium">
			Rating
			<select bind:value={rating} class={[fieldClass, 'mt-1']}>
				<option value={0}>No rating</option>
				{#each [1, 2, 3, 4, 5] as stars (stars)}
					<option value={stars}>{'★'.repeat(stars)}</option>
				{/each}
			</select>
		</label>
		<label class="block text-sm font-medium">
			Finished on
			<input bind:value={finishedOn} type="date" class={[fieldClass, 'mt-1']} />
		</label>
	</div>

	<label class="block text-sm font-medium">
		Review
		<textarea bind:value={review} maxlength="5000" rows="4" class={[fieldClass, 'mt-1 resize-none']}
		></textarea>
	</label>
</FormDialog>
