import type { EmojiNote } from '#lib/shared/types.ts';

export type ReadingList = 'current' | 'up_next';

export type ReadingListItem = EmojiNote & { list: ReadingList };

export type BookDraft = {
	title: string;
	author: string;
	coverUrl: string;
	genre: string;
	// 0: no rating
	rating: number;
	// Day reading finished (YYYY-MM-DD), null until the book is read
	finishedOn: string | null;
	review: string;
};

export type Book = BookDraft & { id: string };

export type MediaKind = 'tv' | 'movie';

// watchlist: to watch someday; up_next: next; watching: in progress; watched: seen, with its review
export type WatchStatus = 'watchlist' | 'up_next' | 'watching' | 'watched';

export type MediaDraft = {
	title: string;
	posterUrl: string;
	genre: string;
	// In half-stars: 0 = no rating, 10 = 5 stars
	rating: number;
	status: WatchStatus;
	// Day the title was watched (YYYY-MM-DD), null otherwise
	watchedOn: string | null;
	review: string;
};

export type Media = MediaDraft & { id: string; kind: MediaKind };
