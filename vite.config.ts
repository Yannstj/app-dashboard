import tailwindcss from '@tailwindcss/vite';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { svelteTesting } from '@testing-library/svelte/vite';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

// Kit's CSP types do not accept a plain origin string; 'self' stands in for the type only
const origin = (url: string | undefined) => (url ? (new URL(url).origin as 'self') : undefined);

export default defineConfig(({ mode }) => {
	const env = loadEnv(mode, process.cwd(), 'VITE_');
	const connect = [origin(env.VITE_API_URL), origin(env.VITE_OIDC_AUTHORITY)].filter(
		(url) => url !== undefined
	);
	return {
		plugins: [
			tailwindcss(),
			sveltekit({
				compilerOptions: {
					// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
					runes: ({ filename }) =>
						filename.split(/[/\\]/).includes('node_modules') ? undefined : true
				},
				adapter: adapter({ fallback: 'index.html' }),
				// Hashes for the inline bootstrap script; the policy is a <meta> tag in the built index.html
				csp: {
					mode: 'hash',
					directives: {
						'default-src': ['none'],
						'script-src': ['self'],
						'style-src': ['self', 'unsafe-inline'],
						'img-src': ['self', 'data:', 'https:'],
						'font-src': ['self', 'data:'],
						'connect-src': ['self', ...connect],
						'frame-src': ['https://open.spotify.com'],
						'form-action': ['self'],
						'base-uri': ['self'],
						'object-src': ['none']
					}
				}
			}),
			// Makes Svelte resolve to the browser build (not the server one) during component tests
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
				// lcov is the format read by Sonar
				reporter: ['text', 'lcov']
			}
		}
	};
});
