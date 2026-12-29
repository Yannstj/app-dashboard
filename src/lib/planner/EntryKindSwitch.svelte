<script lang="ts">
	import { RadioGroup } from 'bits-ui';

	// Chooses what a click on a day creates; selecting the other kind calls onswitch
	let { current, onswitch }: { current: 'event' | 'period'; onswitch: () => void } = $props();

	const kinds = [
		{ value: 'event', label: 'Event' },
		{ value: 'period', label: 'Period' }
	];
</script>

<RadioGroup.Root
	value={current}
	onValueChange={(value) => value !== current && onswitch()}
	aria-label="Kind of entry"
	class="flex gap-2"
>
	{#each kinds as kind (kind.value)}
		<RadioGroup.Item
			value={kind.value}
			class="rounded-lg border border-slate-300 px-4 py-1.5 text-sm hover:bg-slate-50 data-[state=checked]:border-emerald-600 data-[state=checked]:bg-emerald-50 data-[state=checked]:text-emerald-800"
		>
			{kind.label}
		</RadioGroup.Item>
	{/each}
</RadioGroup.Root>
