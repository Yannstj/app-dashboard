<script lang="ts">
	let now = $state(new Date());

	$effect(() => {
		const timer = setInterval(() => (now = new Date()), 1000);
		return () => clearInterval(timer);
	});

	const pad = (value: number) => String(value).padStart(2, '0');
	const hours = $derived(pad(now.getHours() % 12 || 12));
	const minutes = $derived(pad(now.getMinutes()));
	const meridiem = $derived(now.getHours() < 12 ? 'AM' : 'PM');
	const tile = 'rounded-lg bg-neutral-900 px-3 py-2 text-6xl font-semibold text-white shadow-lg';
</script>

<div class="flex items-end gap-2" role="timer" aria-label={`${hours}:${minutes} ${meridiem}`}>
	<span class={tile}>{hours}</span>
	<span class="pb-4 text-4xl font-bold">:</span>
	<span class={tile}>{minutes}</span>
	<span class="mb-1 rounded bg-neutral-900 px-2 py-1 text-sm font-semibold text-white">
		{meridiem}
	</span>
</div>
