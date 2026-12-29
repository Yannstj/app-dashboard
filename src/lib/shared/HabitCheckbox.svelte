<script lang="ts">
	import { Checkbox } from 'bits-ui';
	import CheckIcon from 'phosphor-svelte/lib/CheckIcon';

	type Props = {
		checked: boolean;
		label: string;
		onchange: (checked: boolean) => void;
	};

	let { checked, label, onchange }: Props = $props();
</script>

<Checkbox.Root
	bind:checked={() => checked, (value) => onchange(value)}
	aria-label={label}
	class="flex size-7 shrink-0 items-center justify-center rounded-md border border-slate-300 bg-surface text-white transition-colors hover:border-emerald-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 data-[state=checked]:border-emerald-600 data-[state=checked]:bg-emerald-600"
>
	{#snippet children({ checked })}
		{#if checked}
			<CheckIcon weight="bold" class="size-4" />
		{/if}
	{/snippet}
</Checkbox.Root>
