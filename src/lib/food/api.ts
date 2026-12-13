import { jsonBody, request } from '#lib/shared/client.ts';
import type {
	GroceryCategory,
	GroceryItem,
	MealIdea,
	MealType,
	Recipe,
	RecipeSummary
} from '#lib/food/types.ts';

export function fetchMealIdeas(signal?: AbortSignal): Promise<MealIdea[]> {
	return request('/meal-ideas', { signal });
}

export function createMealIdea(mealType: MealType, name: string): Promise<{ id: string }> {
	return request('/meal-ideas', { method: 'POST', ...jsonBody({ mealType, name }) });
}

export function renameMealIdea(mealIdeaId: string, name: string): Promise<void> {
	return request(`/meal-ideas/${mealIdeaId}`, { method: 'PUT', ...jsonBody({ name }) });
}

export function deleteMealIdea(mealIdeaId: string): Promise<void> {
	return request(`/meal-ideas/${mealIdeaId}`, { method: 'DELETE' });
}

export function fetchGroceryItems(signal?: AbortSignal): Promise<GroceryItem[]> {
	return request('/grocery-items', { signal });
}

export function createGroceryItem(
	category: GroceryCategory,
	label: string
): Promise<{ id: string }> {
	return request('/grocery-items', { method: 'POST', ...jsonBody({ category, label }) });
}

export function updateGroceryItem(itemId: string, label: string, done: boolean): Promise<void> {
	return request(`/grocery-items/${itemId}`, { method: 'PUT', ...jsonBody({ label, done }) });
}

export function deleteGroceryItem(itemId: string): Promise<void> {
	return request(`/grocery-items/${itemId}`, { method: 'DELETE' });
}

export function fetchRecipes(signal?: AbortSignal): Promise<RecipeSummary[]> {
	return request('/recipes', { signal });
}

export function fetchRecipe(recipeId: string, signal?: AbortSignal): Promise<Recipe> {
	return request(`/recipes/${recipeId}`, { signal });
}

export function createRecipe(recipe: Omit<Recipe, 'id'>): Promise<{ id: string }> {
	return request('/recipes', { method: 'POST', ...jsonBody(recipe) });
}

export function saveRecipe(recipe: Recipe): Promise<void> {
	const { id, ...fields } = recipe;
	return request(`/recipes/${id}`, { method: 'PUT', ...jsonBody(fields) });
}

export function deleteRecipe(recipeId: string): Promise<void> {
	return request(`/recipes/${recipeId}`, { method: 'DELETE' });
}
