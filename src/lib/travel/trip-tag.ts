import type { TripTag } from '#lib/travel/types.ts';

// Classes are written out in full: Tailwind does not detect dynamically built ones
export const tripTags: { value: TripTag; label: string; chipClass: string }[] = [
	{ value: 'family', label: 'Family', chipClass: 'bg-purple-100 text-purple-700' },
	{ value: 'work', label: 'Work', chipClass: 'bg-green-100 text-green-800' }
];

export const tripTagOf = (tag: TripTag) => tripTags.find((candidate) => candidate.value === tag)!;
