import type { MealType } from '#lib/food/types.ts';

export const mealTypes: { value: MealType; label: string }[] = [
	{ value: 'breakfast', label: 'Breakfast' },
	{ value: 'lunch', label: 'Lunch' },
	{ value: 'dinner', label: 'Dinner' },
	{ value: 'snack', label: 'Snack' }
];

export const mealTypeLabelOf = (mealType: MealType) =>
	mealTypes.find((candidate) => candidate.value === mealType)!.label;
