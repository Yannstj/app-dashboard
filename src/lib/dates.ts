import type { YearMonth } from './types';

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
	return new Date(year, month - 1, 1).toLocaleDateString('fr-FR', {
		month: 'long',
		year: 'numeric'
	});
}

export function weekdayLabel({ year, month }: YearMonth, day: number): string {
	return new Date(year, month - 1, day).toLocaleDateString('fr-FR', { weekday: 'short' });
}
