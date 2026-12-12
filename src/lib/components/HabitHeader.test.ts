import { render, screen, within } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import HabitHeader from './HabitHeader.svelte';

import { menuItem, openHabitMenu, user } from '#lib/testing/open-menu.ts';

const openMenu = () => openHabitMenu('Sport');

describe('HabitHeader', () => {
	it('renomme via le menu puis Entrée', async () => {
		const onrename = vi.fn();
		render(HabitHeader, { name: 'Sport', onrename, onarchive: vi.fn(), ondelete: vi.fn() });

		await openMenu();
		await user.click(await menuItem('Renommer'));
		const input = await screen.findByLabelText("Nouveau nom de l'habitude");
		await user.clear(input);
		await user.type(input, '  Course  {Enter}');

		expect(onrename).toHaveBeenCalledExactlyOnceWith('Course');
	});

	it('n’envoie rien si le nom est inchangé', async () => {
		const onrename = vi.fn();
		render(HabitHeader, { name: 'Sport', onrename, onarchive: vi.fn(), ondelete: vi.fn() });

		await openMenu();
		await user.click(await menuItem('Renommer'));
		await user.type(await screen.findByLabelText("Nouveau nom de l'habitude"), '{Enter}');

		expect(onrename).not.toHaveBeenCalled();
	});

	it('annule l’édition avec Échap', async () => {
		const onrename = vi.fn();
		render(HabitHeader, { name: 'Sport', onrename, onarchive: vi.fn(), ondelete: vi.fn() });

		await openMenu();
		await user.click(await menuItem('Renommer'));
		await user.type(await screen.findByLabelText("Nouveau nom de l'habitude"), 'x{Escape}');

		expect(onrename).not.toHaveBeenCalled();
		expect(screen.queryByLabelText("Nouveau nom de l'habitude")).not.toBeInTheDocument();
	});

	it('archive via le menu', async () => {
		const onarchive = vi.fn();
		render(HabitHeader, { name: 'Sport', onrename: vi.fn(), onarchive, ondelete: vi.fn() });

		await openMenu();
		await user.click(await menuItem('Archiver'));

		expect(onarchive).toHaveBeenCalledOnce();
	});

	it('supprime après confirmation', async () => {
		const ondelete = vi.fn();
		render(HabitHeader, { name: 'Sport', onrename: vi.fn(), onarchive: vi.fn(), ondelete });

		await openMenu();
		await user.click(await menuItem('Supprimer'));
		const dialog = await screen.findByRole('alertdialog');
		expect(ondelete).not.toHaveBeenCalled();
		await user.click(within(dialog).getByRole('button', { name: 'Supprimer' }));

		expect(ondelete).toHaveBeenCalledOnce();
	});

	it('ne supprime rien quand on annule', async () => {
		const ondelete = vi.fn();
		render(HabitHeader, { name: 'Sport', onrename: vi.fn(), onarchive: vi.fn(), ondelete });

		await openMenu();
		await user.click(await menuItem('Supprimer'));
		await user.click(
			within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Annuler' })
		);

		expect(ondelete).not.toHaveBeenCalled();
	});
});
