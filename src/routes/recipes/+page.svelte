<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import ForkKnifeIcon from 'phosphor-svelte/lib/ForkKnifeIcon';
	import PlusIcon from 'phosphor-svelte/lib/PlusIcon';
	import { createRecipe, fetchRecipes } from '#lib/api.ts';
	import { mealTypeLabelOf } from '#lib/meal-types.ts';
	import PageBanner from '#lib/components/PageBanner.svelte';
	import SpotifyEmbed from '#lib/components/SpotifyEmbed.svelte';
	import type { RecipeSummary } from '#lib/types.ts';

	let recipes = $state<RecipeSummary[]>([]);
	let error = $state<string | null>(null);

	const messageOf = (cause: unknown) => (cause instanceof Error ? cause.message : String(cause));

	onMount(async () => {
		try {
			recipes = await fetchRecipes();
		} catch (cause) {
			error = messageOf(cause);
		}
	});

	async function addRecipe() {
		try {
			const { id } = await createRecipe({
				title: '',
				mealType: 'dinner',
				imageUrl: '',
				ingredients: '',
				instructions: ''
			});
			await goto(resolve('/recipes/[id]', { id }));
		} catch (cause) {
			error = messageOf(cause);
		}
	}
</script>

<PageBanner title="My Recipes" />

<div class="mx-6 mt-8 grid items-start gap-8 lg:grid-cols-[1fr_26rem]">
	<section>
		<h2 class="mb-4 text-3xl font-bold">Recipes</h2>
		<ul class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
			{#each recipes as recipe (recipe.id)}
				<li>
					<a
						href={resolve('/recipes/[id]', { id: recipe.id })}
						class="block overflow-hidden rounded-lg border border-slate-200 shadow-sm hover:shadow-md"
					>
						{#if recipe.imageUrl}
							<img src={recipe.imageUrl} alt="" class="h-40 w-full object-cover" />
						{:else}
							<div class="h-40 w-full bg-slate-100"></div>
						{/if}
						<div class="flex items-center gap-2 p-3">
							<ForkKnifeIcon class="size-4 shrink-0" />
							<span class={['font-medium', !recipe.title && 'text-slate-400']}>
								{recipe.title || 'Nouvelle recette'}
							</span>
							<span class="ml-auto rounded bg-slate-100 px-2 py-0.5 text-xs">
								{mealTypeLabelOf(recipe.mealType)}
							</span>
						</div>
					</a>
				</li>
			{/each}
		</ul>
		<button
			type="button"
			onclick={addRecipe}
			class="mt-3 flex items-center gap-2 rounded px-2 py-2 text-slate-500 hover:bg-slate-100"
		>
			<PlusIcon class="size-5" />
			Nouvelle recette
		</button>
		{#if error}
			<p role="alert" class="mt-2 text-sm text-red-700">{error}</p>
		{/if}
	</section>

	<SpotifyEmbed
		playlistId={import.meta.env.VITE_SPOTIFY_RECIPES_PLAYLIST_ID}
		title="Playlist Spotify des recettes"
	/>
</div>
<div class="h-8"></div>
