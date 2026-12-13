<script lang="ts">
	import { DropdownMenu } from 'bits-ui';
	import ArchiveIcon from 'phosphor-svelte/lib/ArchiveIcon';
	import DotsThreeIcon from 'phosphor-svelte/lib/DotsThreeIcon';
	import PencilSimpleIcon from 'phosphor-svelte/lib/PencilSimpleIcon';
	import TrashIcon from 'phosphor-svelte/lib/TrashIcon';
	import ConfirmDeleteDialog from './ConfirmDeleteDialog.svelte';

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
		// Rien à envoyer si le nom est vide ou inchangé
		if (trimmed && trimmed !== name) onrename(trimmed);
	}

	// Place le focus dans le champ dès son apparition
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
				aria-label="Nouveau nom de l'habitude"
				class="w-32 rounded border border-slate-300 px-2 py-0.5 text-sm font-normal"
			/>
		</form>
	{:else}
		<span>{name}</span>
	{/if}

	<DropdownMenu.Root>
		<DropdownMenu.Trigger
			aria-label={`Actions pour ${name}`}
			class="rounded p-1 text-slate-500 hover:bg-slate-200"
		>
			<DotsThreeIcon weight="bold" class="size-4" />
		</DropdownMenu.Trigger>
		<DropdownMenu.Portal>
			<DropdownMenu.Content
				sideOffset={4}
				// Sans ça, Bits rend le focus au bouton à la fermeture : le champ de renommage perd le focus
				// et son onblur annule l'édition aussitôt
				onCloseAutoFocus={(event) => event.preventDefault()}
				class="z-10 min-w-36 rounded-md border border-slate-200 bg-white p-1 shadow-md"
			>
				<DropdownMenu.Item onSelect={startEditing} class={itemClass}>
					<PencilSimpleIcon class="size-4" />
					Renommer
				</DropdownMenu.Item>
				<DropdownMenu.Item onSelect={onarchive} class={`${itemClass} text-red-700`}>
					<ArchiveIcon class="size-4" />
					Archiver
				</DropdownMenu.Item>
				<DropdownMenu.Item
					onSelect={() => (confirmingDelete = true)}
					class={`${itemClass} text-red-700`}
				>
					<TrashIcon class="size-4" />
					Supprimer
				</DropdownMenu.Item>
			</DropdownMenu.Content>
		</DropdownMenu.Portal>
	</DropdownMenu.Root>
</div>

<ConfirmDeleteDialog
	bind:open={confirmingDelete}
	title={`Supprimer « ${name} » ?`}
	description="L'habitude et tout son historique seront supprimés définitivement. Pour la masquer en gardant les données, utilise plutôt Archiver."
	onconfirm={ondelete}
/>
