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

describe('formatage', () => {
	it('complète le mois et le jour sur deux chiffres', () => {
		expect(toIsoDate({ year: 2026, month: 3 }, 5)).toBe('2026-03-05');
		expect(toMonthParam({ year: 2026, month: 12 })).toBe('2026-12');
	});
});

describe('shiftMonth', () => {
	it('avance et recule dans la même année', () => {
		expect(shiftMonth({ year: 2026, month: 5 }, 1)).toEqual({ year: 2026, month: 6 });
		expect(shiftMonth({ year: 2026, month: 5 }, -1)).toEqual({ year: 2026, month: 4 });
	});

	it('change d’année en décembre et en janvier', () => {
		expect(shiftMonth({ year: 2026, month: 12 }, 1)).toEqual({ year: 2027, month: 1 });
		expect(shiftMonth({ year: 2026, month: 1 }, -1)).toEqual({ year: 2025, month: 12 });
	});
});

describe('daysInMonth', () => {
	it('gère les mois de 30 et 31 jours', () => {
		expect(daysInMonth({ year: 2026, month: 4 })).toBe(30);
		expect(daysInMonth({ year: 2026, month: 12 })).toBe(31);
	});

	it('gère février des années bissextiles', () => {
		expect(daysInMonth({ year: 2024, month: 2 })).toBe(29);
		expect(daysInMonth({ year: 2026, month: 2 })).toBe(28);
	});
});

describe('date courante', () => {
	it('utilise le jour local, sans décalage UTC', () => {
		// 23h30 heure locale le 31 décembre : toISOString() donnerait potentiellement le lendemain
		vi.useFakeTimers();
		vi.setSystemTime(new Date(2026, 11, 31, 23, 30));

		expect(todayIso()).toBe('2026-12-31');
		expect(currentMonth()).toEqual({ year: 2026, month: 12 });
	});
});

describe('libellés français', () => {
	it('nomme le mois et le jour de la semaine', () => {
		expect(monthLabel({ year: 2026, month: 3 })).toBe('mars 2026');
		// Le 1er janvier 2026 est un jeudi
		expect(weekdayLabel({ year: 2026, month: 1 }, 1)).toMatch(/^jeu/);
	});
});

describe('semaines du Planner', () => {
	it('trouve le lundi de la semaine, dimanche compris', () => {
		expect(mondayOf(new Date(2026, 11, 9))).toBe('2026-12-07');
		expect(mondayOf(new Date(2026, 11, 7))).toBe('2026-12-07');
		expect(mondayOf(new Date(2026, 11, 13))).toBe('2026-12-07');
	});

	it('change de semaine en traversant les mois et les années', () => {
		expect(shiftWeek('2026-12-28', 1)).toBe('2027-01-04');
		expect(shiftWeek('2026-12-07', -1)).toBe('2026-11-30');
	});

	it('affiche la plage de la semaine', () => {
		expect(weekLabel('2026-12-07')).toBe('7 déc. – 13 déc.');
	});
});
