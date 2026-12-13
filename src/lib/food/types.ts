import type { MasterTodo } from '#lib/shared/types.ts';

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export type MealIdea = {
	id: string;
	mealType: MealType;
	name: string;
};

export type GroceryCategory =
	| 'produce'
	| 'meat_seafood'
	| 'bread_bakery'
	| 'snacks'
	| 'frozen_foods'
	| 'grains_rice_pasta'
	| 'drinks'
	| 'sauces_dressing_condiments'
	| 'misc';

export type GroceryItem = MasterTodo & { category: GroceryCategory };

export type RecipeSummary = {
	id: string;
	title: string;
	mealType: MealType;
	imageUrl: string;
};

export type Recipe = RecipeSummary & {
	// One ingredient per line
	ingredients: string;
	instructions: string;
};
