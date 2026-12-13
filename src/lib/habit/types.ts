import type { EmojiNote } from '#lib/shared/types.ts';

// 'tracker': the habit grid; the others: routines (morning and evening also feed the Daily Check-In)
export type HabitCategory =
	'tracker' | 'morning' | 'afternoon' | 'evening' | 'self_care' | 'supplement';

export type Habit = {
	id: string;
	name: string;
	position: number;
	category: HabitCategory;
};

export type HabitEntry = {
	habitId: string;
	date: string;
	done: boolean;
};

export type PriorityHabit = EmojiNote;
