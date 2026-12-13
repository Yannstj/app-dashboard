import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError, request } from '#lib/shared/client.ts';
import { getAccessToken, signIn } from '#lib/shared/auth.svelte.ts';

const fetchStub = vi.fn();

const jsonResponse = (status: number, body?: unknown) =>
	new Response(body === undefined ? null : JSON.stringify(body), { status });

beforeEach(() => {
	vi.stubGlobal('fetch', fetchStub);
	sessionStorage.clear();
});
afterEach(() => {
	fetchStub.mockReset();
	vi.unstubAllGlobals();
});

describe('errors', () => {
	it('surfaces the detail of the ProblemDetail', async () => {
		fetchStub.mockResolvedValue(jsonResponse(409, { detail: 'Position déjà prise' }));

		const failure = (await request('/habits').catch((cause) => cause)) as ApiError;

		expect(failure).toBeInstanceOf(ApiError);
		expect(failure.status).toBe(409);
		expect(failure.message).toBe('Position déjà prise');
	});

	it('uses a generic message when the response is not JSON', async () => {
		fetchStub.mockResolvedValue(new Response('boom', { status: 500 }));

		await expect(request('/habits')).rejects.toThrow('Error 500');
	});
});

describe('authentication', () => {
	it('sends the access token in the Authorization header', async () => {
		fetchStub.mockResolvedValue(jsonResponse(200, []));

		await request('/habits');

		expect(fetchStub.mock.calls[0][1].headers.get('Authorization')).toBe('Bearer test-token');
	});

	it('does not call the API without a token, and starts the sign-in', async () => {
		vi.mocked(getAccessToken).mockResolvedValueOnce(null);

		await expect(request('/habits')).rejects.toBeInstanceOf(ApiError);

		expect(fetchStub).not.toHaveBeenCalled();
		expect(signIn).toHaveBeenCalledOnce();
	});

	it('restarts the sign-in on a 401, only once', async () => {
		vi.mocked(signIn).mockClear();
		fetchStub.mockResolvedValue(jsonResponse(401));

		await expect(request('/habits')).rejects.toMatchObject({ status: 401 });
		await expect(request('/habits')).rejects.toMatchObject({ status: 401 });

		expect(signIn).toHaveBeenCalledOnce();
	});

	it('keeps generic messages for 401 and 403', async () => {
		fetchStub.mockResolvedValueOnce(jsonResponse(403, { detail: 'internal detail' }));

		await expect(request('/habits')).rejects.toThrow('Access denied');
	});
});
