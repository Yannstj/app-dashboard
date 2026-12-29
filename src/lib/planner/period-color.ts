import type { PeriodColor } from '#lib/planner/types.ts';

// The pastels of the brand banner. Classes are written out in full: Tailwind does not detect dynamically built ones.
// The cell color is see-through so it works on every theme and the events stay readable
export const periodColors: {
	value: PeriodColor;
	label: string;
	dotClass: string;
	cellClass: string;
}[] = [
	{ value: 'pink', label: 'Pink', dotClass: 'bg-[#f7b6c8]', cellClass: 'bg-[#f7b6c8]/40' },
	{ value: 'peach', label: 'Peach', dotClass: 'bg-[#fcd0a8]', cellClass: 'bg-[#fcd0a8]/40' },
	{ value: 'yellow', label: 'Yellow', dotClass: 'bg-[#fbe8a0]', cellClass: 'bg-[#fbe8a0]/40' },
	{ value: 'green', label: 'Green', dotClass: 'bg-[#b8e6cf]', cellClass: 'bg-[#b8e6cf]/40' },
	{ value: 'blue', label: 'Blue', dotClass: 'bg-[#b3d9f5]', cellClass: 'bg-[#b3d9f5]/40' },
	{ value: 'violet', label: 'Violet', dotClass: 'bg-[#d2c0f2]', cellClass: 'bg-[#d2c0f2]/40' }
];

const colorOf = (color: PeriodColor) => periodColors.find((candidate) => candidate.value === color);

export const dotClassOf = (color: PeriodColor) => colorOf(color)?.dotClass ?? '';
export const cellClassOf = (color: PeriodColor) => colorOf(color)?.cellClass ?? '';
