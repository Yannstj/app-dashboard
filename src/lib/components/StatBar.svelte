<script lang="ts">
	import { Progress } from 'bits-ui';

	let {
		label,
		value,
		max = 100,
		display
	}: { label: string; value: number; max?: number; display: string } = $props();
</script>

<div class="flex items-center gap-3 text-sm">
	<span class="w-28 shrink-0 truncate">{label}</span>
	<Progress.Root {value} {max} aria-label={label} class="h-2 flex-1 rounded-full bg-slate-100">
		<div
			class="h-full rounded-full bg-emerald-600 transition-[width] duration-500"
			style:width="{max > 0 ? (value / max) * 100 : 0}%"
		></div>
	</Progress.Root>
	<span class="w-14 shrink-0 text-right tabular-nums">{display}</span>
</div>
