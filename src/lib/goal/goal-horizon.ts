import type { GoalHorizon } from '#lib/goal/types.ts';

export const goalHorizons: { value: GoalHorizon; label: string }[] = [
	{ value: 'short_term', label: 'Short-Term Goals' },
	{ value: 'long_term', label: 'Long-Term Goals' }
];

export const goalHorizonLabel = (horizon: GoalHorizon) =>
	goalHorizons.find((candidate) => candidate.value === horizon)!.label;
