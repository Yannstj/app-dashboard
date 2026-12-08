import { screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';

// Bits UI pose pointer-events: none sur le body pendant qu'un menu est ouvert : on désactive ce garde-fou
export const user = userEvent.setup({ pointerEventsCheck: 0 });

export async function openHabitMenu(habitName: string) {
	await user.click(screen.getByRole('button', { name: `Actions pour ${habitName}` }));
}

// jsdom ne calcule pas le positionnement : Bits garde le menu en visibility:hidden, et un élément
// caché n'a plus de nom accessible. On cherche donc l'item par son texte
export async function menuItem(label: string) {
	const items = await screen.findAllByRole('menuitem', { hidden: true });
	const found = items.find((item) => item.textContent?.trim() === label);
	if (!found) throw new Error(`Entrée de menu introuvable : ${label}`);
	return found;
}
