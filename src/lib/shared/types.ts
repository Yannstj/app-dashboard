export type YearMonth = {
	year: number;
	month: number;
};

export type MasterTodo = {
	id: string;
	label: string;
	done: boolean;
};

// A sentence preceded by an emoji, shown as a card (Planner highlights, priority habits)
export type EmojiNote = {
	id: string;
	emoji: string;
	text: string;
};
