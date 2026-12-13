<script lang="ts">
	import { onMount } from 'svelte';
	import PlusIcon from 'phosphor-svelte/lib/PlusIcon';
	import TrashIcon from 'phosphor-svelte/lib/TrashIcon';
	import { createMealIdea, deleteMealIdea, fetchMealIdeas, renameMealIdea } from '#lib/api.ts';
	import type { MealIdea, MealType } from '#lib/types.ts';

	// Les classes sont écrites en entier : Tailwind ne détecte pas celles construites dynamiquement
	const MEALS: { type: MealType; title: string; addLabel: string; headingClass: string }[] = [
		{
			type: 'breakfast',
			title: 'Breakfasts:',
			addLabel: 'New Breakfast',
			headingClass: 'bg-pink-100'
		},
		{ type: 'lunch', title: 'Lunches:', addLabel: 'New Lunch', headingClass: 'bg-orange-100' },
		{ type: 'dinner', title: 'Dinners:', addLabel: 'New Dinner', headingClass: 'bg-green-100' },
		{ type: 'snack', title: 'Snacks:', addLabel: 'New Snacks', headingClass: 'bg-blue-100' }
	];

	let mealIdeas = $state<MealIdea[]>([]);
	let error = $state<string | null>(null);

	const messageOf = (cause: unknown) => (cause instanceof Error ? cause.message : String(cause));

	async function run(action: () => Promise<void>) {
		try {
			await action();
			error = null;
		} catch (cause) {
			error = messageOf(cause);
		}
	}

	onMount(() =>
		run(async () => {
			mealIdeas = await fetchMealIdeas();
		})
	);

	const add = (mealType: MealType) =>
		run(async () => {
			const { id } = await createMealIdea(mealType, '');
			mealIdeas.push({ id, mealType, name: '' });
		});

	const rename = (mealIdea: MealIdea, name: string) => {
		if (name === mealIdea.name) return;
		return run(async () => {
			await renameMealIdea(mealIdea.id, name);
			mealIdea.name = name;
		});
	};

	const remove = (mealIdea: MealIdea) =>
		run(async () => {
			await deleteMealIdea(mealIdea.id);
			mealIdeas = mealIdeas.filter((candidate) => candidate.id !== mealIdea.id);
		});
</script>

<section>
	<h2 class="mb-4 rounded bg-slate-100 px-2 py-1 text-2xl font-bold">Meal Plan</h2>
	<div class="grid gap-8 sm:grid-cols-2">
		{#each MEALS as meal (meal.type)}
			<div>
				<h3 class={['mb-3 rounded px-2 py-1 text-2xl font-bold', meal.headingClass]}>
					{meal.title}
				</h3>
				<ul class="mb-3 flex flex-col gap-1">
					{#each mealIdeas.filter((mealIdea) => mealIdea.mealType === meal.type) as mealIdea (mealIdea.id)}
						<li class="group flex items-center gap-2">
							<span aria-hidden="true">•</span>
							<input
								value={mealIdea.name}
								maxlength="200"
								placeholder="Liste"
								aria-label={`Nom du repas (${meal.title})`}
								onchange={(event) => rename(mealIdea, event.currentTarget.value)}
								class="w-full bg-transparent outline-none placeholder:text-slate-300"
							/>
							<button
								type="button"
								onclick={() => remove(mealIdea)}
								aria-label={`Supprimer ${mealIdea.name || 'le repas'}`}
								class="rounded p-1 text-slate-400 opacity-0 group-hover:opacity-100 hover:bg-red-50 hover:text-red-600 focus-visible:opacity-100"
							>
								<TrashIcon class="size-4" />
							</button>
						</li>
					{/each}
				</ul>
				<button
					type="button"
					onclick={() => add(meal.type)}
					class="flex items-center gap-1 rounded border border-slate-300 px-3 py-1 text-sm hover:bg-slate-100"
				>
					<PlusIcon class="size-4" />
					{meal.addLabel}
				</button>
			</div>
		{/each}
	</div>

	{#if error}
		<p role="alert" class="mt-2 text-xs text-red-700">{error}</p>
	{/if}
</section>
