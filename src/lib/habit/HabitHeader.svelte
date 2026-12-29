<script lang="ts">
	import { DropdownMenu } from 'bits-ui';
	import EyeSlashIcon from 'phosphor-svelte/lib/EyeSlashIcon';
	import DotsThreeIcon from 'phosphor-svelte/lib/DotsThreeIcon';
	import PencilSimpleIcon from 'phosphor-svelte/lib/PencilSimpleIcon';
	import TrashIcon from 'phosphor-svelte/lib/TrashIcon';
	import ConfirmDeleteDialog from '#lib/shared/ConfirmDeleteDialog.svelte';

	type Props = {
		name: string;
		onrename: (name: string) => void;
		onarchive: () => void;
		ondelete: () => void;
	};

	let { name, onrename, onarchive, ondelete }: Props = $props();

	let editing = $state(false);
	let draft = $state('');
	let confirmingDelete = $state(false);

	function startEditing() {
		draft = name;
		editing = true;
	}

	function submit(event: SubmitEvent) {
		event.preventDefault();
		const trimmed = draft.trim();
		editing = false;
		// Nothing to send if the name is empty or unchanged
		if (trimmed && trimmed !== name) onrename(trimmed);
	}

	// Focuses the field as soon as it appears
	function focusOnMount(node: HTMLInputElement) {
		node.focus();
		node.select();
	}

	const itemClass =
		'flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-sm outline-none data-highlighted:bg-slate-100';
</script>

<div class="flex items-center justify-center gap-1">
	{#if editing}
		<form onsubmit={submit}>
			<input
				bind:value={draft}
				use:focusOnMount
				onblur={() => (editing = false)}
				onkeydown={(event) => event.key === 'Escape' && (editing = false)}
				maxlength="50"
				aria-label="Habit name"
				class="w-32 rounded border border-slate-300 px-2 py-0.5 text-sm font-normal"
			/>
		</form>
	{:else}
		<span>{name}</span>
	{/if}

	<DropdownMenu.Root>
		<DropdownMenu.Trigger
			aria-label={`Actions for ${name}`}
			class="rounded p-1 text-slate-500 hover:bg-slate-200"
		>
			<DotsThreeIcon weight="bold" class="size-4" />
		</DropdownMenu.Trigger>
		<DropdownMenu.Portal>
			<DropdownMenu.Content
				sideOffset={4}
				// Without this, Bits returns focus to the button on close: the rename field loses focus
				// and its onblur cancels the edit immediately
				onCloseAutoFocus={(event) => event.preventDefault()}
				class="z-10 min-w-36 rounded-md border border-slate-200 bg-surface p-1 shadow-md"
			>
				<DropdownMenu.Item onSelect={startEditing} class={itemClass}>
					<PencilSimpleIcon class="size-4" />
					Rename
				</DropdownMenu.Item>
				<DropdownMenu.Item onSelect={onarchive} class={`${itemClass} text-red-700`}>
					<EyeSlashIcon class="size-4" />
					Archive
				</DropdownMenu.Item>
				<DropdownMenu.Item
					onSelect={() => (confirmingDelete = true)}
					class={`${itemClass} text-red-700`}
				>
					<TrashIcon class="size-4" />
					Delete
				</DropdownMenu.Item>
			</DropdownMenu.Content>
		</DropdownMenu.Portal>
	</DropdownMenu.Root>
</div>

<ConfirmDeleteDialog
	bind:open={confirmingDelete}
	title={`Delete “${name}”?`}
	description="The habit and its entire history will be permanently deleted. To hide it and keep the data, use Archive instead."
	onconfirm={ondelete}
/>
