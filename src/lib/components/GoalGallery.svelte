<script lang="ts">
	import PlusIcon from 'phosphor-svelte/lib/PlusIcon';
	import { goalStatusOf } from '#lib/goal-status.ts';
	import type { Goal } from '#lib/types.ts';

	type Props = {
		title: string;
		goals: Goal[];
		onadd: () => void;
		onselect: (goal: Goal) => void;
	};

	let { title, goals, onadd, onselect }: Props = $props();
</script>

<section>
	<h3 class="mb-3 text-xl font-semibold">{title}</h3>
	<ul class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
		{#each goals as goal (goal.id)}
			{@const status = goalStatusOf(goal.status)}
			<li>
				<button
					type="button"
					onclick={() => onselect(goal)}
					aria-label={`Modifier ${goal.title}`}
					class="block w-full overflow-hidden rounded-lg border border-slate-200 text-left shadow-sm hover:shadow-md"
				>
					{#if goal.imageUrl}
						<img src={goal.imageUrl} alt="" class="h-36 w-full object-cover" />
					{:else}
						<div class="h-36 w-full bg-slate-100"></div>
					{/if}
					<div class="flex flex-col gap-2 p-3">
						<span class="font-medium">{goal.emoji} {goal.title}</span>
						<span class={['w-fit rounded px-2 py-0.5 text-xs', status.chipClass]}>
							{status.label}
						</span>
					</div>
				</button>
			</li>
		{/each}
	</ul>
	<button
		type="button"
		onclick={onadd}
		class="mt-3 flex items-center gap-2 rounded px-2 py-2 text-slate-500 hover:bg-slate-100"
	>
		<PlusIcon class="size-5" />
		Nouvel objectif
	</button>
</section>
