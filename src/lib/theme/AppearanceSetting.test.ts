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
	document.documentElement.classList.remove('dark', 'sand');
	vi.unstubAllGlobals();
});

describe('AppearanceSetting', () => {
	it('switches the page between the dark, sand and white themes', async () => {
		render(AppearanceSetting);

		await user.click(screen.getByRole('radio', { name: 'Dark' }));
		expect(document.documentElement).toHaveClass('dark');
		expect(screen.getByRole('radio', { name: 'Dark' })).toBeChecked();

		await user.click(screen.getByRole('radio', { name: 'Sand' }));
		expect(document.documentElement).toHaveClass('sand');
		expect(document.documentElement).not.toHaveClass('dark');

		await user.click(screen.getByRole('radio', { name: 'White' }));
		expect(document.documentElement).not.toHaveClass('sand');
	});
});
