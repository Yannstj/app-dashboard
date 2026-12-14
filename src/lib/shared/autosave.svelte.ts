import { onDestroy } from 'svelte';
import { messageOf } from '#lib/shared/errors.svelte.ts';

const AUTOSAVE_DELAY_MS = 1000;

type SaveStatus = 'saved' | 'pending' | 'error';

const LABELS: Record<SaveStatus, string> = {
	saved: 'Saved',
	pending: 'Saving…',
	error: 'Save failed'
};

// Autosaves 1 s after the last keystroke, on blur (save) and when leaving the page.
// `read` returns the watched content as text, or null until it is loaded
// (avoids overwriting existing data with nothing). `write` sends it to the API.
// Call during component initialization (uses $effect and onDestroy).
export function createAutosave(read: () => string | null, write: () => Promise<void>) {
	let status = $state<SaveStatus>('saved');
	let error = $state<string | null>(null);
	// Last saved content: avoids rewriting what has not changed
	let lastSaved: string | null = null;
	let saving = false;
	let paused = false;

	async function save() {
		const current = read();
		if (paused || saving || current === null || current === lastSaved) return;
		saving = true;
		try {
			await write();
			lastSaved = current;
			error = null;
			status = read() === current ? 'saved' : 'pending';
		} catch (cause) {
			status = 'error';
			error = messageOf(cause);
		} finally {
			saving = false;
		}
		// The content changed again while sending
		if (status === 'pending') await save();
	}

	// Re-run (and timer cancelled) on every content change
	$effect(() => {
		const current = read();
		if (current === null) return;
		if (current === lastSaved) {
			status = 'saved';
			return;
		}
		status = 'pending';
		const timer = setTimeout(save, AUTOSAVE_DELAY_MS);
		return () => clearTimeout(timer);
	});

	onDestroy(save);

	return {
		get label() {
			return LABELS[status];
		},
		get error() {
			return error;
		},
		save,
		// Called right after loading: the loaded content is already saved
		markLoaded() {
			lastSaved = read();
			status = 'saved';
		},
		// Suspends sending, e.g. while the item is being deleted
		pause() {
			paused = true;
		},
		resume() {
			paused = false;
		}
	};
}
