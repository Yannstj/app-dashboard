import { render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import PageBanner from '#lib/layout/PageBanner.svelte';
import { loadImages } from '#lib/image/images.svelte.ts';

const location = vi.hoisted(() => ({ pathname: '/' }));
vi.mock('$app/state', () => ({ page: { url: location } }));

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
		vi.stubGlobal(
			'fetch',
			vi.fn(async () => new Response(JSON.stringify([{ id: 'mine', kind: 'banner' }])))
		);
		await loadImages();

		location.pathname = '/planner';
		const { container } = render(PageBanner, { title: 'My Planner' });

		expect(container.querySelector('img[src="http://api.test/images/mine"]')).toBeInTheDocument();
		expect(screen.queryByAltText('colored_sekai')).not.toBeInTheDocument();
		expect(screen.getByRole('heading', { name: 'My Planner' })).toBeInTheDocument();
		vi.unstubAllGlobals();
	});
});
