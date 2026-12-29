// Applies the theme before the first paint, so a dark page does not flash white.
// A separate file: the content security policy refuses scripts written in the page.
// Same rule as src/lib/theme/theme.svelte.ts
const stored = localStorage.getItem('theme');
if (stored === 'sand' || stored === 'dark') {
	document.documentElement.classList.add(stored);
} else if (stored !== 'white' && matchMedia('(prefers-color-scheme: dark)').matches) {
	document.documentElement.classList.add('dark');
}
