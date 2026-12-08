export type Habit = {
	id: string;
	name: string;
	position: number;
};

export type HabitEntry = {
	habitId: string;
	date: string;
	done: boolean;
};

export type YearMonth = {
	year: number;
	month: number;
};
