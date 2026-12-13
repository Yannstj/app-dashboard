export const messageOf = (cause: unknown) =>
	cause instanceof Error ? cause.message : String(cause);

// Runs an action and keeps the last error message (null if it succeeded)
export function createRunner() {
	let error = $state<string | null>(null);

	return {
		get error() {
			return error;
		},
		set error(value: string | null) {
			error = value;
		},
		async run(action: () => Promise<void>) {
			try {
				await action();
				error = null;
			} catch (cause) {
				error = messageOf(cause);
			}
		}
	};
}
