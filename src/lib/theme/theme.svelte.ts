export type ThemePreference = 'light' | 'dark' | 'system';

const STORAGE_KEY = 'theme';
const DARK_QUERY = '(prefers-color-scheme: dark)';

const stored = (): ThemePreference => {
	const value = localStorage.getItem(STORAGE_KEY);
	return value === 'light' || value === 'dark' ? value : 'system';
};

let preference = $state<ThemePreference>('system');
// What is displayed: the preference, with "system" resolved
let dark = $state(false);

export const theme = {
	get preference() {
		return preference;
	},
	get dark() {
		return dark;
	}
};

// Same rule as static/theme-init.js, which applies it before the first paint
function apply() {
	dark = preference === 'dark' || (preference === 'system' && matchMedia(DARK_QUERY).matches);
	document.documentElement.classList.toggle('dark', dark);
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
