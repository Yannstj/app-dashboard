import { render, screen } from '@testing-library/svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { user } from '#lib/shared/testing/bits-ui.ts';
import AppearanceSetting from '#lib/theme/AppearanceSetting.svelte';

beforeEach(() => {
	localStorage.clear();
	vi.stubGlobal('matchMedia', () => ({
		matches: false,
		addEventListener: () => {},
		removeEventListener: () => {}
	}));
});
afterEach(() => {
	document.documentElement.classList.remove('dark');
	vi.unstubAllGlobals();
});

describe('AppearanceSetting', () => {
	it('switches the page to dark and back to light', async () => {
		render(AppearanceSetting);

		await user.click(screen.getByRole('radio', { name: 'Dark' }));
		expect(document.documentElement).toHaveClass('dark');
		expect(screen.getByRole('radio', { name: 'Dark' })).toBeChecked();

		await user.click(screen.getByRole('radio', { name: 'Light' }));
		expect(document.documentElement).not.toHaveClass('dark');
	});
});
