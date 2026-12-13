import type { YearMonth } from '#lib/types.ts';

// Toutes ces fonctions travaillent en heure locale : on n'utilise jamais toISOString(),
// qui convertit en UTC et peut décaler le jour autour de minuit.

const pad = (value: number) => String(value).padStart(2, '0');

export function toIsoDate({ year, month }: YearMonth, day: number): string {
	return `${year}-${pad(month)}-${pad(day)}`;
}

export function toMonthParam({ year, month }: YearMonth): string {
	return `${year}-${pad(month)}`;
}

export function currentMonth(): YearMonth {
	const now = new Date();
	return { year: now.getFullYear(), month: now.getMonth() + 1 };
}

export function todayIso(): string {
	const now = new Date();
	return toIsoDate({ year: now.getFullYear(), month: now.getMonth() + 1 }, now.getDate());
}

export function shiftMonth({ year, month }: YearMonth, delta: number): YearMonth {
	const index = year * 12 + (month - 1) + delta;
	return { year: Math.floor(index / 12), month: (index % 12) + 1 };
}

export function daysInMonth({ year, month }: YearMonth): number {
	return new Date(year, month, 0).getDate();
}

export function monthLabel({ year, month }: YearMonth): string {
	return new Date(year, month - 1, 1).toLocaleDateString('en-US', {
		month: 'long',
		year: 'numeric'
	});
}

export function weekdayLabel({ year, month }: YearMonth, day: number): string {
	return new Date(year, month - 1, day).toLocaleDateString('en-US', { weekday: 'short' });
}

// Une semaine du Planner est identifiée par son lundi, au format AAAA-MM-JJ
export function mondayOf(date: Date = new Date()): string {
	const sinceMonday = (date.getDay() + 6) % 7;
	const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate() - sinceMonday);
	return toIsoDate({ year: monday.getFullYear(), month: monday.getMonth() + 1 }, monday.getDate());
}

export function shiftWeek(weekStart: string, delta: number): string {
	const [year, month, day] = weekStart.split('-').map(Number);
	return mondayOf(new Date(year, month - 1, day + delta * 7));
}

export function weekLabel(weekStart: string): string {
	const [year, month, day] = weekStart.split('-').map(Number);
	const monday = new Date(year, month - 1, day);
	const sunday = new Date(year, month - 1, day + 6);
	const format = (date: Date) =>
		date.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
	return `${format(monday)} – ${format(sunday)}`;
}

// « 8 mai 2024 » à partir d'un jour AAAA-MM-JJ, sans passer par Date.parse (qui lirait en UTC)
export function dayLabel(isoDay: string): string {
	const [year, month, day] = isoDay.split('-').map(Number);
	return new Date(year, month - 1, day).toLocaleDateString('en-US', {
		day: 'numeric',
		month: 'long',
		year: 'numeric'
	});
}
