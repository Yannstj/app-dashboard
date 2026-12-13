import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import Sidebar from './Sidebar.svelte';

describe('Sidebar', () => {
	it('marque la page courante', () => {
		render(Sidebar, { currentPath: '/habits' });

		expect(screen.getByRole('link', { name: 'Habit Tracker' })).toHaveAttribute(
			'aria-current',
			'page'
		);
		expect(screen.getByRole('link', { name: 'My Planner' })).not.toHaveAttribute('aria-current');
	});

	it('marque Home uniquement sur la racine', () => {
		render(Sidebar, { currentPath: '/' });

		expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
	});

	it('affiche les pages à venir sans en faire des liens', () => {
		render(Sidebar, { currentPath: '/' });

		expect(screen.getByText('Meals & Groceries')).toHaveAttribute('aria-disabled', 'true');
		expect(screen.queryByRole('link', { name: 'Meals & Groceries' })).not.toBeInTheDocument();
	});

	it('réduit et rouvre le menu', async () => {
		render(Sidebar, { currentPath: '/' });

		await userEvent.click(screen.getByRole('button', { name: 'Réduire le menu' }));

		expect(screen.getByRole('button', { name: 'Ouvrir le menu' })).toBeInTheDocument();
	});
});
