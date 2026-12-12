<script lang="ts">
	import { AlertDialog } from 'bits-ui';

	type Props = {
		open: boolean;
		habitName: string;
		onconfirm: () => void;
	};

	let { open = $bindable(), habitName, onconfirm }: Props = $props();
</script>

<AlertDialog.Root bind:open>
	<AlertDialog.Portal>
		<AlertDialog.Overlay class="fixed inset-0 z-50 bg-black/40" />
		<AlertDialog.Content
			class="fixed top-1/2 left-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl bg-white p-6 shadow-2xl"
		>
			<AlertDialog.Title class="text-lg font-semibold"
				>Supprimer « {habitName} » ?</AlertDialog.Title
			>
			<AlertDialog.Description class="mt-2 text-sm text-slate-600">
				L'habitude et tout son historique seront supprimés définitivement. Pour la masquer en
				gardant les données, utilise plutôt Archiver.
			</AlertDialog.Description>
			<div class="mt-6 flex justify-end gap-2">
				<AlertDialog.Cancel class="rounded-md px-4 py-2 text-sm hover:bg-slate-100">
					Annuler
				</AlertDialog.Cancel>
				<AlertDialog.Action
					onclick={onconfirm}
					class="rounded-md bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700"
				>
					Supprimer
				</AlertDialog.Action>
			</div>
		</AlertDialog.Content>
	</AlertDialog.Portal>
</AlertDialog.Root>
