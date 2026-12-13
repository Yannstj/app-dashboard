import { afterEach, describe, expect, it, vi } from 'vitest';
import {
	currentMonth,
	daysInMonth,
	mondayOf,
	monthLabel,
	shiftMonth,
	shiftWeek,
	todayIso,
	toIsoDate,
	toMonthParam,
	weekdayLabel,
	weekLabel
} from './dates';

afterEach(() => vi.useRealTimers());

describe('formatting', () => {
	it('pads month and day to two digits', () => {
		expect(toIsoDate({ year: 2026, month: 3 }, 5)).toBe('2026-03-05');
		expect(toMonthParam({ year: 2026, month: 12 })).toBe('2026-12');
	});
});

describe('shiftMonth', () => {
	it('moves forward and back within the same year', () => {
		expect(shiftMonth({ year: 2026, month: 5 }, 1)).toEqual({ year: 2026, month: 6 });
		expect(shiftMonth({ year: 2026, month: 5 }, -1)).toEqual({ year: 2026, month: 4 });
	});

	it('rolls over the year in December and January', () => {
		expect(shiftMonth({ year: 2026, month: 12 }, 1)).toEqual({ year: 2027, month: 1 });
		expect(shiftMonth({ year: 2026, month: 1 }, -1)).toEqual({ year: 2025, month: 12 });
	});
});

describe('daysInMonth', () => {
	it('handles 30 and 31 day months', () => {
		expect(daysInMonth({ year: 2026, month: 4 })).toBe(30);
		expect(daysInMonth({ year: 2026, month: 12 })).toBe(31);
	});

	it('handles February in leap years', () => {
		expect(daysInMonth({ year: 2024, month: 2 })).toBe(29);
		expect(daysInMonth({ year: 2026, month: 2 })).toBe(28);
	});
});

describe('current date', () => {
	it('uses the local day, without UTC shift', () => {
		// 23h30 heure locale le 31 décembre : toISOString() donnerait potentiellement le lendemain
		vi.useFakeTimers();
		vi.setSystemTime(new Date(2026, 11, 31, 23, 30));

		expect(todayIso()).toBe('2026-12-31');
		expect(currentMonth()).toEqual({ year: 2026, month: 12 });
	});
});

describe('English labels', () => {
	it('names the month and the weekday', () => {
		expect(monthLabel({ year: 2026, month: 3 })).toBe('March 2026');
		// Le 1er janvier 2026 est un jeudi
		expect(weekdayLabel({ year: 2026, month: 1 }, 1)).toMatch(/^Thu/);
	});
});

describe('Planner weeks', () => {
	it('finds the Monday of the week, Sunday included', () => {
		expect(mondayOf(new Date(2026, 11, 9))).toBe('2026-12-07');
		expect(mondayOf(new Date(2026, 11, 7))).toBe('2026-12-07');
		expect(mondayOf(new Date(2026, 11, 13))).toBe('2026-12-07');
	});

	it('changes week across months and years', () => {
		expect(shiftWeek('2026-12-28', 1)).toBe('2027-01-04');
		expect(shiftWeek('2026-12-07', -1)).toBe('2026-11-30');
	});

	it('shows the week range', () => {
		expect(weekLabel('2026-12-07')).toBe('Dec 7 – Dec 13');
	});
});
