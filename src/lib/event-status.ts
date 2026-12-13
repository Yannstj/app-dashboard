import type { EventStatus } from '#lib/types.ts';

// Les classes sont écrites en entier : Tailwind ne détecte pas celles construites dynamiquement
export const eventStatuses: { value: EventStatus; label: string; chipClass: string }[] = [
	{ value: 'planned', label: 'Planifié', chipClass: 'bg-blue-100 text-blue-700' },
	{ value: 'in_progress', label: 'En cours', chipClass: 'bg-orange-100 text-amber-700' },
	{ value: 'done', label: 'Terminé', chipClass: 'bg-green-100 text-green-800' },
	{ value: 'not_started', label: 'Non commencé', chipClass: 'bg-red-100 text-red-700' }
];

export const chipClassOf = (status: EventStatus) =>
	eventStatuses.find((candidate) => candidate.value === status)?.chipClass ?? '';
