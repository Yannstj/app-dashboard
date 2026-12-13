export const messageOf = (cause: unknown) =>
	cause instanceof Error ? cause.message : String(cause);

// Exécute une action et garde le message de la dernière erreur (null si elle a réussi)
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
