<script lang="ts">
	import { fieldClass } from '#lib/field-class.ts';
	import FormDialog from './FormDialog.svelte';
	import type { Book, BookDraft } from '#lib/types.ts';

	type Props = {
		// null : création d'un nouveau livre
		book: Book | null;
		onsave: (draft: BookDraft) => void;
		ondelete: () => void;
		onclose: () => void;
	};

	let { book, onsave, ondelete, onclose }: Props = $props();

	// Le composant est recréé à chaque ouverture : les valeurs initiales sont voulues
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
	title={book ? 'Modifier le livre' : 'Nouveau livre'}
	description="Book Reviews"
	onsubmit={submit}
	ondelete={book ? ondelete : undefined}
	{onclose}
>
	<label class="block text-sm font-medium">
		Titre
		<input bind:value={title} maxlength="200" required class={[fieldClass, 'mt-1']} />
	</label>

	<div class="grid grid-cols-2 gap-3">
		<label class="block text-sm font-medium">
			Auteur
			<input bind:value={author} maxlength="100" class={[fieldClass, 'mt-1']} />
		</label>
		<label class="block text-sm font-medium">
			Genre
			<input bind:value={genre} maxlength="50" class={[fieldClass, 'mt-1']} />
		</label>
	</div>

	<label class="block text-sm font-medium">
		Couverture (adresse web)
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
			Note
			<select bind:value={rating} class={[fieldClass, 'mt-1']}>
				<option value={0}>Pas de note</option>
				{#each [1, 2, 3, 4, 5] as stars (stars)}
					<option value={stars}>{'★'.repeat(stars)}</option>
				{/each}
			</select>
		</label>
		<label class="block text-sm font-medium">
			Fini le
			<input bind:value={finishedOn} type="date" class={[fieldClass, 'mt-1']} />
		</label>
	</div>

	<label class="block text-sm font-medium">
		Avis
		<textarea bind:value={review} maxlength="5000" rows="4" class={[fieldClass, 'mt-1 resize-none']}
		></textarea>
	</label>
</FormDialog>
