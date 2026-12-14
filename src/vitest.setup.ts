import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

// No real Keycloak in tests: the user is always signed in
vi.mock('#lib/shared/auth.svelte.ts', () => ({
	auth: { status: 'authenticated', user: { email: 'me@test.dev', name: 'Me' } },
	authEnabled: true,
	init: vi.fn(),
	signIn: vi.fn(),
	signOut: vi.fn(),
	getAccessToken: vi.fn(async () => 'test-token')
}));
