export type HabitMonthStat = { month: number; done: number; possible: number; rate: number };

export type HabitStat = {
	id: string;
	name: string;
	done: number;
	possible: number;
	rate: number;
	currentStreak: number;
	bestStreak: number;
};

export type HabitStats = { year: number; monthlyRates: HabitMonthStat[]; habits: HabitStat[] };

export type BookStats = {
	year: number;
	total: number;
	averageRating: number | null;
	perMonth: number[];
};

export type MediaStats = {
	year: number;
	movies: number;
	tvShows: number;
	averageRating: number | null;
	perMonth: number[];
};

export type PlannerStats = { weeks: { weekStart: string; total: number; done: number }[] };
