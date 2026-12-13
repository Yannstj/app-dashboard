import { screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';

// Bits UI sets pointer-events: none on the body while a menu is open: this check is disabled
export const user = userEvent.setup({ pointerEventsCheck: 0 });

export async function openHabitMenu(habitName: string) {
	await user.click(screen.getByRole('button', { name: `Actions for ${habitName}` }));
}

// jsdom does not compute positioning: Bits keeps the menu in visibility:hidden, and a hidden
// element has no accessible name. So the item is looked up by its text
export async function menuItem(label: string) {
	const items = await screen.findAllByRole('menuitem', { hidden: true });
	const found = items.find((item) => item.textContent?.trim() === label);
	if (!found) throw new Error(`Menu item not found: ${label}`);
	return found;
}
