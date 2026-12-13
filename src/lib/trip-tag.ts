import type { TripTag } from '#lib/types.ts';

// Les classes sont écrites en entier : Tailwind ne détecte pas celles construites dynamiquement
export const tripTags: { value: TripTag; label: string; chipClass: string }[] = [
	{ value: 'family', label: 'Family', chipClass: 'bg-purple-100 text-purple-700' },
	{ value: 'work', label: 'Work', chipClass: 'bg-green-100 text-green-800' }
];

export const tripTagOf = (tag: TripTag) => tripTags.find((candidate) => candidate.value === tag)!;
