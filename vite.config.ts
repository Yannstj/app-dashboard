import tailwindcss from '@tailwindcss/vite';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { svelteTesting } from '@testing-library/svelte/vite';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	plugins: [
		tailwindcss(),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			adapter: adapter({ fallback: 'index.html' })
		}),
		// Fait résoudre Svelte côté navigateur (et non serveur) pendant les tests de composants
		svelteTesting()
	],
	test: {
		environment: 'jsdom',
		include: ['src/**/*.test.ts'],
		setupFiles: ['./src/vitest.setup.ts'],
		env: { VITE_API_URL: 'http://api.test' },
		coverage: {
			provider: 'v8',
			include: ['src/lib/**', 'src/routes/**'],
			// lcov est le format lu par Sonar
			reporter: ['text', 'lcov']
		}
	}
});
