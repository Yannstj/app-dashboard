<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Dialog } from 'bits-ui';
	import XIcon from 'phosphor-svelte/lib/XIcon';

	type Props = {
		title: string;
		description?: string;
		onsubmit: (submitEvent: SubmitEvent) => void;
		// Absent on creation: the Delete button is not shown
		ondelete?: () => void;
		onclose: () => void;
		// Failure message of the last save: the dialog stays open with the typed values
		error?: string | null;
		children: Snippet;
	};

	let { title, description, onsubmit, ondelete, onclose, error, children }: Props = $props();
</script>

<Dialog.Root open onOpenChange={(open) => !open && onclose()}>
	<Dialog.Portal>
		<Dialog.Overlay class="fixed inset-0 z-50 bg-black/40" />
		<Dialog.Content
			class="fixed top-1/2 left-1/2 z-50 max-h-[90vh] w-full max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl bg-surface p-6 shadow-2xl"
		>
			<div class="mb-4 flex items-start justify-between">
				<div>
					<Dialog.Title class="text-lg font-semibold">{title}</Dialog.Title>
					{#if description}
						<Dialog.Description class="text-sm text-slate-500">{description}</Dialog.Description>
					{/if}
				</div>
				<Dialog.Close aria-label="Close" class="rounded p-1 text-slate-400 hover:bg-slate-100">
					<XIcon class="size-5" />
				</Dialog.Close>
			</div>

			<form {onsubmit} class="flex flex-col gap-4">
				{@render children()}

				{#if error}
					<p role="alert" class="text-sm text-red-700">{error}</p>
				{/if}

				<div class="flex items-center justify-between">
					{#if ondelete}
						<button
							type="button"
							onclick={ondelete}
							class="rounded px-3 py-2 text-sm text-red-600 hover:bg-red-50"
						>
							Delete
						</button>
					{:else}
						<span></span>
					{/if}
					<button
						type="submit"
						class="rounded-md bg-emerald-600 px-4 py-2 text-sm text-white hover:bg-emerald-700"
					>
						Save
					</button>
				</div>
			</form>
		</Dialog.Content>
	</Dialog.Portal>
</Dialog.Root>
