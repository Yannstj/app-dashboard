import type { GoalStatus } from '#lib/types.ts';

// Les classes sont écrites en entier : Tailwind ne détecte pas celles construites dynamiquement
export const goalStatuses: { value: GoalStatus; label: string; chipClass: string }[] = [
	{ value: 'not_started', label: 'Not Started', chipClass: 'bg-red-100 text-red-700' },
	{ value: 'getting_started', label: 'Getting Started', chipClass: 'bg-pink-100 text-pink-700' },
	{ value: 'in_process', label: 'In Process', chipClass: 'bg-blue-100 text-blue-700' },
	{
		value: 'gaining_momentum',
		label: 'Gaining Momentum',
		chipClass: 'bg-purple-100 text-purple-700'
	},
	{ value: 'on_hold', label: 'On hold', chipClass: 'bg-orange-100 text-amber-700' },
	{ value: 'accomplished', label: 'Accomplished', chipClass: 'bg-green-100 text-green-800' }
];

export const goalStatusOf = (status: GoalStatus) =>
	goalStatuses.find((candidate) => candidate.value === status)!;
