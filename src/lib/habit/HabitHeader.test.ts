import { render, screen, within } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import HabitHeader from '#lib/habit/HabitHeader.svelte';

import { menuItem, openHabitMenu, user } from '#lib/shared/testing/bits-ui.ts';

const openMenu = () => openHabitMenu('Sport');

describe('HabitHeader', () => {
	it('renames via the menu then Enter', async () => {
		const onrename = vi.fn();
		render(HabitHeader, { name: 'Sport', onrename, onarchive: vi.fn(), ondelete: vi.fn() });

		await openMenu();
		await user.click(await menuItem('Rename'));
		const input = await screen.findByLabelText('Habit name');
		await user.clear(input);
		await user.type(input, '  Course  {Enter}');

		expect(onrename).toHaveBeenCalledExactlyOnceWith('Course');
	});

	it('sends nothing if the name is unchanged', async () => {
		const onrename = vi.fn();
		render(HabitHeader, { name: 'Sport', onrename, onarchive: vi.fn(), ondelete: vi.fn() });

		await openMenu();
		await user.click(await menuItem('Rename'));
		await user.type(await screen.findByLabelText('Habit name'), '{Enter}');

		expect(onrename).not.toHaveBeenCalled();
	});

	it('cancels editing with Escape', async () => {
		const onrename = vi.fn();
		render(HabitHeader, { name: 'Sport', onrename, onarchive: vi.fn(), ondelete: vi.fn() });

		await openMenu();
		await user.click(await menuItem('Rename'));
		await user.type(await screen.findByLabelText('Habit name'), 'x{Escape}');

		expect(onrename).not.toHaveBeenCalled();
		expect(screen.queryByLabelText('Habit name')).not.toBeInTheDocument();
	});

	it('archives via the menu', async () => {
		const onarchive = vi.fn();
		render(HabitHeader, { name: 'Sport', onrename: vi.fn(), onarchive, ondelete: vi.fn() });

		await openMenu();
		await user.click(await menuItem('Archive'));

		expect(onarchive).toHaveBeenCalledOnce();
	});

	it('deletes after confirmation', async () => {
		const ondelete = vi.fn();
		render(HabitHeader, { name: 'Sport', onrename: vi.fn(), onarchive: vi.fn(), ondelete });

		await openMenu();
		await user.click(await menuItem('Delete'));
		const dialog = await screen.findByRole('alertdialog');
		expect(ondelete).not.toHaveBeenCalled();
		await user.click(within(dialog).getByRole('button', { name: 'Delete' }));

		expect(ondelete).toHaveBeenCalledOnce();
	});

	it('deletes nothing when cancelled', async () => {
		const ondelete = vi.fn();
		render(HabitHeader, { name: 'Sport', onrename: vi.fn(), onarchive: vi.fn(), ondelete });

		await openMenu();
		await user.click(await menuItem('Delete'));
		await user.click(
			within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Cancel' })
		);

		expect(ondelete).not.toHaveBeenCalled();
	});
});
