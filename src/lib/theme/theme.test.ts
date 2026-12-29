import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { initTheme, setTheme, theme } from '#lib/theme/theme.svelte.ts';

// jsdom has no matchMedia: a stand-in whose answer the tests control
let systemDark = false;
let listeners: (() => void)[] = [];

const changeSystemTo = (dark: boolean) => {
	systemDark = dark;
	listeners.forEach((listener) => listener());
};

beforeEach(() => {
	systemDark = false;
	listeners = [];
	localStorage.clear();
	vi.stubGlobal('matchMedia', () => ({
		get matches() {
			return systemDark;
		},
		addEventListener: (_type: string, listener: () => void) => listeners.push(listener),
		removeEventListener: (_type: string, listener: () => void) => {
			listeners = listeners.filter((registered) => registered !== listener);
		}
	}));
});
afterEach(() => {
	document.documentElement.classList.remove('dark', 'sand');
	vi.unstubAllGlobals();
});

const isDark = () => document.documentElement.classList.contains('dark');
const isSand = () => document.documentElement.classList.contains('sand');

describe('theme', () => {
	it('follows the system setting by default, live, between white and dark', () => {
		systemDark = true;
		initTheme();
		expect(isDark()).toBe(true);
		expect(theme.current).toBe('dark');

		changeSystemTo(false);
		expect(isDark()).toBe(false);
		expect(isSand()).toBe(false);
		expect(theme.current).toBe('white');
	});

	it('forces a theme whatever the system says', () => {
		initTheme();

		setTheme('dark');
		expect(isDark()).toBe(true);

		changeSystemTo(true);
		setTheme('sand');
		expect(isSand()).toBe(true);
		expect(isDark()).toBe(false);
		expect(theme.current).toBe('sand');

		setTheme('white');
		expect(isSand()).toBe(false);
		expect(isDark()).toBe(false);
	});

	it('keeps the choice for the next visit, except "system" which is the default', () => {
		setTheme('dark');
		expect(localStorage.getItem('theme')).toBe('dark');

		setTheme('system');
		expect(localStorage.getItem('theme')).toBeNull();
	});

	it('restores the stored choice at start', () => {
		localStorage.setItem('theme', 'sand');
		initTheme();
		expect(isSand()).toBe(true);
	});

	it('forgets the "light" choice of the previous versions', () => {
		localStorage.setItem('theme', 'light');
		initTheme();
		expect(theme.preference).toBe('system');
	});

	it('stops following the system once cleaned up', () => {
		const stop = initTheme();
		stop();

		changeSystemTo(true);
		expect(isDark()).toBe(false);
	});
});
