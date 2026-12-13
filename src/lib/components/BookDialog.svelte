<script lang="ts">
	import { Dialog } from 'bits-ui';
	import XIcon from 'phosphor-svelte/lib/XIcon';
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
						{book ? 'Modifier le livre' : 'Nouveau livre'}
					</Dialog.Title>
					<Dialog.Description class="text-sm text-slate-500">Book Reviews</Dialog.Description>
				</div>
				<Dialog.Close aria-label="Fermer" class="rounded p-1 text-slate-400 hover:bg-slate-100">
					<XIcon class="size-5" />
				</Dialog.Close>
			</div>

			<form onsubmit={submit} class="flex flex-col gap-4">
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
					<textarea
						bind:value={review}
						maxlength="5000"
						rows="4"
						class={[fieldClass, 'mt-1 resize-none']}></textarea>
				</label>

				<div class="flex items-center justify-between">
					{#if book}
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
