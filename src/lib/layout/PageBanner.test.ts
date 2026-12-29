import { render, screen } from '@testing-library/svelte';
import { tick } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import PageBanner from '#lib/layout/PageBanner.svelte';
import { loadImages } from '#lib/image/images.svelte.ts';
import type { UserImage } from '#lib/image/types.ts';
import { setTheme } from '#lib/theme/theme.svelte.ts';

const location = vi.hoisted(() => ({ pathname: '/' }));
vi.mock('$app/state', () => ({ page: { url: location } }));

// The images the backend says the user has uploaded
async function uploaded(images: UserImage[]) {
	vi.stubGlobal(
		'fetch',
		vi.fn(async () => new Response(JSON.stringify(images)))
	);
	await loadImages();
	vi.unstubAllGlobals();
}

afterEach(() => localStorage.clear());

describe('PageBanner', () => {
	it('shows the page title', () => {
		location.pathname = '/planner';
		render(PageBanner, { title: 'My Planner' });
		expect(screen.getByRole('heading', { name: 'My Planner' })).toBeInTheDocument();
	});

	it('links back to the home page from any other page', () => {
		location.pathname = '/planner';
		render(PageBanner, { title: 'My Planner' });
		expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
	});

	it('has no home link on the home page', () => {
		location.pathname = '/';
		render(PageBanner, { title: 'Home' });
		expect(screen.queryByRole('link', { name: 'Home' })).not.toBeInTheDocument();
	});

	it('shows the uploaded banner instead of the brand one', async () => {
		await uploaded([{ id: 'mine', kind: 'banner' }]);

		const { container } = render(PageBanner, { title: 'My Planner' });

		expect(container.querySelector('img[src="http://api.test/images/mine"]')).toBeInTheDocument();
		expect(screen.queryByAltText('colored_sekai')).not.toBeInTheDocument();
		expect(screen.getByRole('heading', { name: 'My Planner' })).toBeInTheDocument();
	});
});

describe('PageBanner by theme', () => {
	beforeEach(() => {
		location.pathname = '/planner';
	});
	afterEach(() => setTheme('white'));

	it('shows the banner of the user for the current theme', async () => {
		await uploaded([
			{ id: 'white', kind: 'banner' },
			{ id: 'sand', kind: 'banner_sand' },
			{ id: 'dark', kind: 'banner_dark' }
		]);

		setTheme('sand');
		const { container } = render(PageBanner, { title: 'My Planner' });
		expect(container.querySelector('img[src="http://api.test/images/sand"]')).toBeInTheDocument();

		setTheme('dark');
		await tick();
		expect(container.querySelector('img[src="http://api.test/images/dark"]')).toBeInTheDocument();
	});

	it('falls back on the banner of the white theme when the theme has none', async () => {
		await uploaded([{ id: 'white', kind: 'banner' }]);
		setTheme('dark');

		const { container } = render(PageBanner, { title: 'My Planner' });

		expect(container.querySelector('img[src="http://api.test/images/white"]')).toBeInTheDocument();
	});

	it('does not use the banner of another theme', async () => {
		await uploaded([{ id: 'dark', kind: 'banner_dark' }]);
		setTheme('sand');

		render(PageBanner, { title: 'My Planner' });

		expect(screen.getByAltText('colored_sekai')).toBeInTheDocument();
	});

	it('falls back on the dark version of the brand banner when the user has none', async () => {
		await uploaded([]);
		setTheme('dark');

		render(PageBanner, { title: 'My Planner' });

		expect(screen.getByAltText('colored_sekai').getAttribute('src')).toContain('wordmark-dark');
	});

	it('uses the light brand banner in the white and sand themes', async () => {
		await uploaded([]);
		setTheme('sand');

		render(PageBanner, { title: 'My Planner' });

		expect(screen.getByAltText('colored_sekai').getAttribute('src')).not.toContain('wordmark-dark');
	});
});
