<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import ArrowLeftIcon from 'phosphor-svelte/lib/ArrowLeftIcon';
	import TrashIcon from 'phosphor-svelte/lib/TrashIcon';
	import { deleteRecipe, fetchRecipe, saveRecipe } from '#lib/api.ts';
	import ConfirmDeleteDialog from '#lib/components/ConfirmDeleteDialog.svelte';
	import { mealTypes } from '#lib/meal-types.ts';
	import type { Recipe } from '#lib/types.ts';

	const AUTOSAVE_DELAY_MS = 1000;

	type SaveStatus = 'saved' | 'pending' | 'error';

	const recipeId = page.params.id!;

	let recipe = $state<Recipe | null>(null);
	let status = $state<SaveStatus>('saved');
	let error = $state<string | null>(null);
	let confirmingDelete = $state(false);
	// Ce qui est déjà enregistré : sert à ne pas réécrire une recette qui n'a pas changé
	let lastSaved = '';

	const messageOf = (cause: unknown) => (cause instanceof Error ? cause.message : String(cause));
	const snapshot = () => JSON.stringify(recipe);

	onMount(async () => {
		try {
			recipe = await fetchRecipe(recipeId);
			lastSaved = snapshot();
		} catch (cause) {
			error = messageOf(cause);
		}
	});

	async function save() {
		if (!recipe || snapshot() === lastSaved) return;
		const saving = snapshot();
		try {
			await saveRecipe(recipe);
			lastSaved = saving;
			status = snapshot() === saving ? 'saved' : 'pending';
			error = null;
		} catch (cause) {
			status = 'error';
			error = messageOf(cause);
		}
	}

	// Enregistre 1 s après la dernière frappe ; l'effet est relancé (et le minuteur annulé) à chaque modification
	$effect(() => {
		const current = snapshot();
		if (!recipe || current === lastSaved) return;
		status = 'pending';
		const timer = setTimeout(save, AUTOSAVE_DELAY_MS);
		return () => clearTimeout(timer);
	});

	async function remove() {
		try {
			await deleteRecipe(recipeId);
			await goto(resolve('/recipes'));
		} catch (cause) {
			error = messageOf(cause);
		}
	}

	const statusLabel = $derived(
		status === 'saved' ? 'Sauvegardé' : status === 'pending' ? 'Enregistrement…' : 'Échec'
	);

	const fieldClass = 'w-full rounded-md border border-slate-300 px-3 py-2 text-sm';
</script>

<div class="mx-auto max-w-3xl px-6 py-10">
	<div class="mb-6 flex items-center justify-between">
		<a
			href={resolve('/recipes')}
			class="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800"
		>
			<ArrowLeftIcon class="size-4" />
			My Recipes
		</a>
		{#if recipe}
			<div class="flex items-center gap-4">
				<span class="text-xs text-slate-400" aria-live="polite">{statusLabel}</span>
				<button
					type="button"
					onclick={() => (confirmingDelete = true)}
					aria-label="Supprimer la recette"
					class="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
				>
					<TrashIcon class="size-5" />
				</button>
			</div>
		{/if}
	</div>

	{#if recipe}
		<input
			bind:value={recipe.title}
			onblur={save}
			maxlength="200"
			placeholder="Nouvelle recette"
			aria-label="Titre de la recette"
			class="mb-6 w-full bg-transparent text-4xl font-bold outline-none placeholder:text-slate-300"
		/>

		<div class="mb-6 grid gap-4 sm:grid-cols-[10rem_1fr]">
			<label class="block text-sm font-medium">
				Type
				<select bind:value={recipe.mealType} onblur={save} class={[fieldClass, 'mt-1']}>
					{#each mealTypes as option (option.value)}
						<option value={option.value}>{option.label}</option>
					{/each}
				</select>
			</label>
			<label class="block text-sm font-medium">
				Image (adresse web)
				<input
					bind:value={recipe.imageUrl}
					onblur={save}
					type="url"
					maxlength="2000"
					placeholder="https://…"
					class={[fieldClass, 'mt-1']}
				/>
			</label>
		</div>

		{#if recipe.imageUrl}
			<img src={recipe.imageUrl} alt="" class="mb-6 max-h-80 w-full rounded-lg object-cover" />
		{/if}

		<h2 class="mb-2 text-2xl font-bold">Ingredients:</h2>
		<textarea
			bind:value={recipe.ingredients}
			onblur={save}
			maxlength="5000"
			rows="6"
			placeholder="Un ingrédient par ligne"
			aria-label="Ingrédients"
			class="mb-8 w-full resize-y bg-transparent leading-relaxed outline-none placeholder:text-slate-300"
		></textarea>

		<h2 class="mb-2 text-2xl font-bold">Instructions:</h2>
		<textarea
			bind:value={recipe.instructions}
			onblur={save}
			maxlength="20000"
			rows="12"
			placeholder="Écris les étapes ici..."
			aria-label="Instructions"
			class="w-full resize-y bg-transparent leading-relaxed outline-none placeholder:text-slate-300"
		></textarea>
	{/if}

	{#if error}
		<p role="alert" class="mt-4 text-sm text-red-700">{error}</p>
	{/if}
</div>

<ConfirmDeleteDialog
	bind:open={confirmingDelete}
	title={`Supprimer « ${recipe?.title || 'Nouvelle recette'} » ?`}
	description="La recette, ses ingrédients et ses étapes seront supprimés définitivement."
	onconfirm={remove}
/>
