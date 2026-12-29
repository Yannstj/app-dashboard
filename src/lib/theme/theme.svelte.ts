export type ThemePreference = 'white' | 'sand' | 'dark' | 'system';
export type Theme = 'white' | 'sand' | 'dark';

const STORAGE_KEY = 'theme';
const DARK_QUERY = '(prefers-color-scheme: dark)';

const stored = (): ThemePreference => {
	const value = localStorage.getItem(STORAGE_KEY);
	return value === 'white' || value === 'sand' || value === 'dark' ? value : 'system';
};

let preference = $state<ThemePreference>('system');
// What is displayed: the preference, with "system" resolved (to white or dark, never sand)
let current = $state<Theme>('white');

export const theme = {
	get preference() {
		return preference;
	},
	get current() {
		return current;
	}
};

// Same rule as static/theme-init.js, which applies it before the first paint
function apply() {
	if (preference !== 'system') current = preference;
	else current = matchMedia(DARK_QUERY).matches ? 'dark' : 'white';
	document.documentElement.classList.toggle('sand', current === 'sand');
	document.documentElement.classList.toggle('dark', current === 'dark');
}

// Returns the function that stops following the system setting
export function initTheme() {
	preference = stored();
	apply();
	const query = matchMedia(DARK_QUERY);
	query.addEventListener('change', apply);
	return () => query.removeEventListener('change', apply);
}

export function setTheme(next: ThemePreference) {
	preference = next;
	// "system" is the default: nothing to remember
	if (next === 'system') localStorage.removeItem(STORAGE_KEY);
	else localStorage.setItem(STORAGE_KEY, next);
	apply();
}
