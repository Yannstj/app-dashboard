import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import AirplaneTiltIcon from 'phosphor-svelte/lib/AirplaneTiltIcon';
import Sidebar from './Sidebar.svelte';

describe('Sidebar', () => {
	it('marks the current page', () => {
		render(Sidebar, { currentPath: '/habits' });

		expect(screen.getByRole('link', { name: 'Habit Tracker' })).toHaveAttribute(
			'aria-current',
			'page'
		);
		expect(screen.getByRole('link', { name: 'My Planner' })).not.toHaveAttribute('aria-current');
	});

	it('marks Home only on the root', () => {
		render(Sidebar, { currentPath: '/' });

		expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
	});

	it('shows upcoming pages without making them links', () => {
		const sections = [{ title: 'Test', items: [{ label: 'Bientôt', icon: AirplaneTiltIcon }] }];
		render(Sidebar, { currentPath: '/', sections });

		expect(screen.getByText('Bientôt')).toHaveAttribute('aria-disabled', 'true');
		expect(screen.queryByRole('link', { name: 'Bientôt' })).not.toBeInTheDocument();
	});

	it('collapses and reopens the menu', async () => {
		render(Sidebar, { currentPath: '/' });

		await userEvent.click(screen.getByRole('button', { name: 'Collapse menu' }));

		expect(screen.getByRole('button', { name: 'Open menu' })).toBeInTheDocument();
	});
});
