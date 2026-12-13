export type DailyCheckInData = {
	gratitude: string;
	affirmation: string;
	breakfast: string;
	lunch: string;
	dinner: string;
	snacks: string;
};

export type JournalEntrySummary = {
	id: string;
	title: string;
	createdAt: string;
	updatedAt: string;
};

export type JournalEntry = JournalEntrySummary & { content: string };
