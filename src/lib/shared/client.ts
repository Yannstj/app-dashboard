import { authEnabled, getAccessToken, signIn } from '#lib/shared/auth.svelte.ts';

const API_URL: string = import.meta.env.VITE_API_URL;

export class ApiError extends Error {
	constructor(
		readonly status: number,
		message: string
	) {
		super(message);
	}
}

// Set before a 401-triggered sign-in: a second 401 after coming back does not redirect again
const REDIRECT_FLAG = 'auth-redirected';

export async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
	const headers = new Headers(init.headers);
	if (authEnabled) {
		const token = await getAccessToken();
		if (!token) {
			await signIn();
			throw new ApiError(401, 'Authentication required');
		}
		headers.set('Authorization', `Bearer ${token}`);
	}

	const response = await fetch(`${API_URL}${path}`, { ...init, headers });

	if (authEnabled && response.status === 401 && !sessionStorage.getItem(REDIRECT_FLAG)) {
		sessionStorage.setItem(REDIRECT_FLAG, '1');
		await signIn();
	}
	if (response.ok) sessionStorage.removeItem(REDIRECT_FLAG);

	if (!response.ok) {
		if (response.status === 401) throw new ApiError(401, 'Authentication required');
		if (response.status === 403) throw new ApiError(403, 'Access denied');
		// The backend message carries the raw id: not meant for the user
		if (response.status === 404) throw new ApiError(404, 'This item no longer exists');
		// The backend returns a ProblemDetail ({ detail }) for business errors
		const problem = await response.json().catch(() => null);
		throw new ApiError(response.status, problem?.detail ?? `Error ${response.status}`);
	}

	// 204 responses have no body
	const body = await response.text();
	return (body ? JSON.parse(body) : undefined) as T;
}

export const jsonBody = (payload: unknown): RequestInit => ({
	headers: { 'Content-Type': 'application/json' },
	body: JSON.stringify(payload)
});
