import { onDestroy } from 'svelte';
import { messageOf } from '#lib/errors.svelte.ts';

const AUTOSAVE_DELAY_MS = 1000;

type SaveStatus = 'saved' | 'pending' | 'error';

const LABELS: Record<SaveStatus, string> = {
	saved: 'Sauvegardé',
	pending: 'Enregistrement…',
	error: 'Erreur de sauvegarde'
};

// Sauvegarde automatique 1 s après la dernière frappe, au blur (save) et quand on quitte la page.
// `read` renvoie le contenu surveillé sous forme de texte, ou null tant qu'il n'est pas chargé
// (évite d'écraser les données existantes par du vide). `write` l'envoie à l'API.
// À appeler à l'initialisation d'un composant (utilise $effect et onDestroy).
export function createAutosave(read: () => string | null, write: () => Promise<void>) {
	let status = $state<SaveStatus>('saved');
	let error = $state<string | null>(null);
	// Dernier contenu enregistré : évite de réécrire ce qui n'a pas changé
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
		// Le contenu a encore changé pendant l'envoi
		if (status === 'pending') await save();
	}

	// Relancé (et minuteur annulé) à chaque modification du contenu
	$effect(() => {
		const current = read();
		if (current === null || current === lastSaved) return;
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
		// Appelé juste après le chargement : le contenu chargé est déjà enregistré
		markLoaded() {
			lastSaved = read();
			status = 'saved';
		},
		// Suspend les envois, par exemple pendant la suppression de l'élément
		pause() {
			paused = true;
		},
		resume() {
			paused = false;
		}
	};
}
