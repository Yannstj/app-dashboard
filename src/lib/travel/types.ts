export type TripTag = 'family' | 'work';

export type TripDraft = {
	title: string;
	imageUrl: string;
	// Start and end days (YYYY-MM-DD)
	startDate: string;
	endDate: string;
	tag: TripTag;
};

export type Trip = TripDraft & { id: string };

export type PackingItemDraft = { label: string; notes: string };

export type PackingItem = PackingItemDraft & { id: string; done: boolean };
