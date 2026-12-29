import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { initTheme, setTheme } from '#lib/theme/theme.svelte.ts';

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
	document.documentElement.classList.remove('dark');
	vi.unstubAllGlobals();
});

const isDark = () => document.documentElement.classList.contains('dark');

describe('theme', () => {
	it('follows the system setting by default, live', () => {
		systemDark = true;
		initTheme();
		expect(isDark()).toBe(true);

		changeSystemTo(false);
		expect(isDark()).toBe(false);
	});

	it('forces dark or light whatever the system says', () => {
		initTheme();

		setTheme('dark');
		expect(isDark()).toBe(true);

		changeSystemTo(true);
		setTheme('light');
		expect(isDark()).toBe(false);
	});

	it('keeps the choice for the next visit, except "system" which is the default', () => {
		setTheme('dark');
		expect(localStorage.getItem('theme')).toBe('dark');

		setTheme('system');
		expect(localStorage.getItem('theme')).toBeNull();
	});

	it('restores the stored choice at start', () => {
		localStorage.setItem('theme', 'dark');
		initTheme();
		expect(isDark()).toBe(true);
	});

	it('stops following the system once cleaned up', () => {
		const stop = initTheme();
		stop();

		changeSystemTo(true);
		expect(isDark()).toBe(false);
	});
});
