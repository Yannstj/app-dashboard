import type { WeekDay } from '#lib/workout/types.ts';
import type { PlannerDay } from '#lib/planner/types.ts';
import type { YearMonth } from '#lib/shared/types.ts';

// All these functions work in local time: never use toISOString(),
// which converts to UTC and can shift the day around midnight.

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

// The month of a YYYY-MM-DD day
export function monthOf(isoDay: string): YearMonth {
	const [year, month] = isoDay.split('-').map(Number);
	return { year, month };
}

// The day before or after a YYYY-MM-DD day
export function shiftDay(isoDay: string, delta: number): string {
	const [year, month, day] = isoDay.split('-').map(Number);
	const shifted = new Date(year, month - 1, day + delta);
	return toIsoDate(
		{ year: shifted.getFullYear(), month: shifted.getMonth() + 1 },
		shifted.getDate()
	);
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

// A Planner week is identified by its Monday, in YYYY-MM-DD format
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

// "May 8, 2024" from a YYYY-MM-DD day, without Date.parse (which would read as UTC)
export function dayLabel(isoDay: string): string {
	const [year, month, day] = isoDay.split('-').map(Number);
	return new Date(year, month - 1, day).toLocaleDateString('en-US', {
		day: 'numeric',
		month: 'long',
		year: 'numeric'
	});
}

const WEEK_DAYS: WeekDay[] = [
	'sunday',
	'monday',
	'tuesday',
	'wednesday',
	'thursday',
	'friday',
	'saturday'
];

export const weekDayOf = (date: Date = new Date()): WeekDay => WEEK_DAYS[date.getDay()];

// The Planner groups Saturday and Sunday in a single "weekend" card
export function plannerDayOf(date: Date = new Date()): PlannerDay {
	const day = weekDayOf(date);
	return day === 'saturday' || day === 'sunday' ? 'weekend' : day;
}

export const MONTH_LABELS = Array.from({ length: 12 }, (_, index) =>
	new Date(2000, index).toLocaleDateString('en-US', { month: 'short' })
);
