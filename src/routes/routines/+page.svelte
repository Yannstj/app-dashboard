<script lang="ts">
	import PageBanner from '#lib/components/PageBanner.svelte';
	import RoutineChecklist from '#lib/components/RoutineChecklist.svelte';
	import type { HabitCategory } from '#lib/types.ts';

	const routines: { title: string; category: Exclude<HabitCategory, 'tracker'> }[] = [
		{ title: 'Morning Routine', category: 'morning' },
		{ title: 'Afternoon Routine', category: 'afternoon' },
		{ title: 'Evening Routine', category: 'evening' },
		{ title: 'Self-Care Routine', category: 'self_care' },
		{ title: 'Supplement Routine', category: 'supplement' }
	];
</script>

<PageBanner title="Routines" />

<div class="mx-6 mt-8 grid gap-8 sm:grid-cols-2 xl:grid-cols-3">
	{#each routines as routine (routine.category)}
		<RoutineChecklist title={routine.title} category={routine.category} />
	{/each}
</div>
<div class="h-8"></div>
