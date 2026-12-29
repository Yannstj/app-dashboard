import { render, screen } from '@testing-library/svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { user } from '#lib/shared/testing/bits-ui.ts';
import Sidebar from '#lib/layout/Sidebar.svelte';

const goto = vi.hoisted(() => vi.fn());
vi.mock('$app/navigation', () => ({ goto }));

beforeEach(() => goto.mockClear());
// Elements added by hand to the page are not removed by the render cleanup
afterEach(() =>
	document.querySelectorAll('input, [role="dialog"]').forEach((node) => node.remove())
);

const isOpen = () => screen.queryByRole('button', { name: 'Collapse menu' }) !== null;
const openMenu = () => user.click(screen.getByRole('button', { name: 'Open menu' }));

describe('Sidebar', () => {
	it('is closed by default and opens with the tab', async () => {
		render(Sidebar, { currentPath: '/' });
		expect(isOpen()).toBe(false);

		await openMenu();
		expect(isOpen()).toBe(true);
	});

	it('opens and closes with Ctrl+K', async () => {
		render(Sidebar, { currentPath: '/' });

		await user.keyboard('{Control>}k{/Control}');
		expect(isOpen()).toBe(true);

		await user.keyboard('{Control>}k{/Control}');
		expect(isOpen()).toBe(false);
	});

	it('closes when a page is chosen, even the current one', async () => {
		render(Sidebar, { currentPath: '/habits' });
		await openMenu();

		await user.click(screen.getByRole('link', { name: 'Habit Tracker' }));
		expect(isOpen()).toBe(false);
	});

	it('closes on a click outside', async () => {
		render(Sidebar, { currentPath: '/' });
		await openMenu();

		await user.click(document.body);
		expect(isOpen()).toBe(false);
	});

	it('stays open on a click inside', async () => {
		render(Sidebar, { currentPath: '/' });
		await openMenu();

		await user.click(screen.getByRole('navigation', { name: 'Main navigation' }));
		expect(isOpen()).toBe(true);
	});

	it('closes with Escape', async () => {
		render(Sidebar, { currentPath: '/' });
		await openMenu();

		await user.keyboard('{Escape}');
		expect(isOpen()).toBe(false);
	});

	it('puts the focus on the current page when it opens', async () => {
		render(Sidebar, { currentPath: '/habits' });
		await openMenu();

		expect(screen.getByRole('link', { name: 'Habit Tracker' })).toHaveFocus();
	});

	it('moves the focus with the arrows and wraps around', async () => {
		render(Sidebar, { currentPath: '/habits' });
		await openMenu();

		await user.keyboard('{ArrowDown}');
		expect(screen.getByRole('link', { name: 'Journal' })).toHaveFocus();

		await user.keyboard('{ArrowUp}{ArrowUp}');
		expect(screen.getByRole('link', { name: 'My Planner' })).toHaveFocus();

		await user.keyboard('{ArrowUp}');
		expect(screen.getByRole('link', { name: 'Settings' })).toHaveFocus();

		await user.keyboard('{ArrowDown}');
		expect(screen.getByRole('link', { name: 'My Planner' })).toHaveFocus();
	});

	it('jumps to the first and last page with Home and End', async () => {
		render(Sidebar, { currentPath: '/habits' });
		await openMenu();

		await user.keyboard('{End}');
		expect(screen.getByRole('link', { name: 'Settings' })).toHaveFocus();

		await user.keyboard('{Home}');
		expect(screen.getByRole('link', { name: 'My Planner' })).toHaveFocus();
	});

	it('gives the focus back when closed with Escape', async () => {
		render(Sidebar, { currentPath: '/' });
		const tab = screen.getByRole('button', { name: 'Open menu' });
		await user.click(tab);

		await user.keyboard('{Escape}');
		expect(tab).toHaveFocus();
	});

	it('leaves the arrows to the page while the focus is outside the menu', async () => {
		render(Sidebar, { currentPath: '/' });
		await openMenu();
		(document.activeElement as HTMLElement).blur();

		const arrowDown = new KeyboardEvent('keydown', { key: 'ArrowDown', cancelable: true });
		window.dispatchEvent(arrowDown);
		expect(arrowDown.defaultPrevented).toBe(false);
	});

	it('goes home with the h key', async () => {
		render(Sidebar, { currentPath: '/habits' });

		await user.keyboard('h');
		expect(goto).toHaveBeenCalledWith('/');
	});

	it('closes the menu when going home with h', async () => {
		render(Sidebar, { currentPath: '/habits' });
		await openMenu();
		(document.activeElement as HTMLElement).blur();

		await user.keyboard('h');
		expect(isOpen()).toBe(false);
	});

	it('does nothing on h while typing in a field', async () => {
		render(Sidebar, { currentPath: '/habits' });
		const field = document.body.appendChild(document.createElement('input'));
		field.focus();

		await user.keyboard('hello');
		expect(goto).not.toHaveBeenCalled();
		expect(field).toHaveValue('hello');
	});

	it('does nothing on h with a dialog open', async () => {
		render(Sidebar, { currentPath: '/habits' });
		document.body.appendChild(document.createElement('div')).setAttribute('role', 'dialog');

		await user.keyboard('h');
		expect(goto).not.toHaveBeenCalled();
	});

	it('does nothing on h with a modifier held or already on the home page', async () => {
		const { unmount } = render(Sidebar, { currentPath: '/habits' });
		await user.keyboard('{Control>}h{/Control}');
		await user.keyboard('{Shift>}h{/Shift}');
		unmount();

		render(Sidebar, { currentPath: '/' });
		await user.keyboard('h');
		expect(goto).not.toHaveBeenCalled();
	});
});
