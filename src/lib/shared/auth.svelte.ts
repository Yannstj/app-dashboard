import { goto } from '$app/navigation';
import { InMemoryWebStorage, UserManager, WebStorageStateStore, type User } from 'oidc-client-ts';

const CALLBACK_PATH = '/auth/callback';

// VITE_AUTH_ENABLED=false: no login, for local use only. Anything else keeps authentication on
export const authEnabled = import.meta.env.VITE_AUTH_ENABLED !== 'false';

const manager = new UserManager({
	authority: import.meta.env.VITE_OIDC_AUTHORITY,
	client_id: import.meta.env.VITE_OIDC_CLIENT_ID,
	response_type: 'code',
	scope: 'openid profile email',
	redirect_uri: `${location.origin}${CALLBACK_PATH}`,
	post_logout_redirect_uri: location.origin,
	// Tokens live in memory only. The state store must survive the redirect to Keycloak
	// (state + PKCE verifier, no token), hence sessionStorage.
	userStore: new WebStorageStateStore({ store: new InMemoryWebStorage() }),
	stateStore: new WebStorageStateStore({ store: window.sessionStorage }),
	automaticSilentRenew: true
});

type AuthUser = { email: string; name: string };

export const auth: { status: 'loading' | 'authenticated' | 'anonymous'; user: AuthUser | null } =
	$state({ status: 'loading', user: null });

function setUser(user: User) {
	auth.user = {
		email: user.profile.email ?? '',
		name: user.profile.name ?? ''
	};
	auth.status = 'authenticated';
}

manager.events.addUserLoaded(setUser);
manager.events.addSilentRenewError(() => manager.signinRedirect());

export const signIn = () => manager.signinRedirect();

export const signOut = () => manager.signoutRedirect();

export async function getAccessToken(): Promise<string | null> {
	const user = await manager.getUser();
	return user && !user.expired ? user.access_token : null;
}

export async function init(): Promise<void> {
	if (!authEnabled) {
		auth.status = 'authenticated';
		return;
	}
	const isCallback = location.pathname === CALLBACK_PATH;
	try {
		const user = isCallback ? await manager.signinRedirectCallback() : await manager.getUser();
		if (user && !user.expired) {
			// Leave the callback URL (no route) before showing the app, else a 404 flashes
			if (isCallback) await goto('/', { replaceState: true });
			setUser(user);
			return;
		}
	} catch {
		if (isCallback) {
			// No automatic retry here: a broken callback would loop between the app and Keycloak
			await goto('/', { replaceState: true });
			auth.status = 'anonymous';
			return;
		}
	}
	try {
		await manager.signinRedirect();
	} catch {
		// Keycloak unreachable or misconfigured: offer a retry instead of an endless "Signing in…"
		auth.status = 'anonymous';
	}
}
