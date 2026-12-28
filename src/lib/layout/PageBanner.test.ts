import { render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import PageBanner from '#lib/layout/PageBanner.svelte';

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
});
