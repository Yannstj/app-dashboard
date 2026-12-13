import type { WatchStatus } from '#lib/media/types.ts';

export const watchStatuses: { value: WatchStatus; label: string }[] = [
	{ value: 'watchlist', label: 'Watch List' },
	{ value: 'up_next', label: 'Up Next' },
	{ value: 'watching', label: 'Watching' },
	{ value: 'watched', label: 'Watched' }
];
