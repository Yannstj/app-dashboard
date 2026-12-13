import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { auth, signOut } from '#lib/shared/auth.svelte.ts';
import Layout from './+layout.svelte';

vi.mock('$app/state', () => ({ page: { url: new URL('http://localhost/') } }));

const status = (value: 'loading' | 'authenticated' | 'anonymous') => (auth.status = value);

afterEach(() => status('authenticated'));

describe('layout', () => {
	it('only shows the sign-in screen while not authenticated', () => {
		status('loading');
		render(Layout, { children: (() => {}) as never, params: {}, data: {} });

		expect(screen.getByText('Signing in…')).toBeInTheDocument();
		expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
		expect(screen.queryByRole('button', { name: 'Sign out' })).not.toBeInTheDocument();
	});

	it('shows the app and the Sign out button once authenticated', async () => {
		render(Layout, { children: (() => {}) as never, params: {}, data: {} });

		expect(screen.getByRole('navigation')).toBeInTheDocument();
		await userEvent.click(screen.getByRole('button', { name: 'Sign out' }));
		expect(signOut).toHaveBeenCalledOnce();
	});
});
