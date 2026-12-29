import { render, screen } from '@testing-library/svelte';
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

describe('PageBanner in dark mode', () => {
	beforeEach(() => {
		location.pathname = '/planner';
		setTheme('dark');
	});
	afterEach(() => setTheme('light'));

	it('shows the dark banner of the user', async () => {
		await uploaded([
			{ id: 'light', kind: 'banner' },
			{ id: 'dark', kind: 'banner_dark' }
		]);

		const { container } = render(PageBanner, { title: 'My Planner' });

		expect(container.querySelector('img[src="http://api.test/images/dark"]')).toBeInTheDocument();
	});

	it('falls back on the banner of the light mode when there is no dark one', async () => {
		await uploaded([{ id: 'light', kind: 'banner' }]);

		const { container } = render(PageBanner, { title: 'My Planner' });

		expect(container.querySelector('img[src="http://api.test/images/light"]')).toBeInTheDocument();
	});

	it('falls back on the dark version of the brand banner when the user has none', async () => {
		await uploaded([]);

		render(PageBanner, { title: 'My Planner' });

		expect(screen.getByAltText('colored_sekai').getAttribute('src')).toContain('wordmark-dark');
	});

	it('is not used in light mode', async () => {
		setTheme('light');
		await uploaded([{ id: 'dark', kind: 'banner_dark' }]);

		render(PageBanner, { title: 'My Planner' });

		const wordmarkSource = screen.getByAltText('colored_sekai').getAttribute('src');
		expect(wordmarkSource).not.toContain('wordmark-dark');
	});
});
