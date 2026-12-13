// 'tracker': the habit grid; the others: routines (morning and evening also feed the Daily Check-In)
export type HabitCategory =
	'tracker' | 'morning' | 'afternoon' | 'evening' | 'self_care' | 'supplement';

export type Habit = {
	id: string;
	name: string;
	position: number;
	category: HabitCategory;
};

export type DailyCheckInData = {
	gratitude: string;
	affirmation: string;
	breakfast: string;
	lunch: string;
	dinner: string;
	snacks: string;
};

export type HabitEntry = {
	habitId: string;
	date: string;
	done: boolean;
};

export type YearMonth = {
	year: number;
	month: number;
};

export type EventStatus = 'in_progress' | 'done' | 'planned' | 'not_started';

export type CalendarKind = 'general' | 'workouts';

export type CalendarEvent = {
	id: string;
	calendar: CalendarKind;
	date: string;
	title: string;
	status: EventStatus;
	comment: string | null;
};

export type CalendarEventDraft = Pick<CalendarEvent, 'title' | 'status' | 'comment'>;

export type MasterTodo = {
	id: string;
	label: string;
	done: boolean;
};

// Planner slots: Monday to Friday, then the weekend grouped
export type PlannerDay = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'weekend';

export type PlannerTask = MasterTodo & { day: PlannerDay };

// A sentence preceded by an emoji, shown as a card (Planner highlights, priority habits)
export type EmojiNote = {
	id: string;
	emoji: string;
	text: string;
};

export type PlannerHighlight = EmojiNote & { day: PlannerDay };

export type PriorityHabit = EmojiNote;

export type WeekPlan = {
	tasks: PlannerTask[];
	highlights: PlannerHighlight[];
};

export type JournalEntrySummary = {
	id: string;
	title: string;
	createdAt: string;
	updatedAt: string;
};

export type JournalEntry = JournalEntrySummary & { content: string };

export type GoalHorizon = 'short_term' | 'long_term';

export type GoalStatus =
	| 'not_started'
	| 'getting_started'
	| 'in_process'
	| 'gaining_momentum'
	| 'on_hold'
	| 'accomplished';

export type GoalDraft = {
	horizon: GoalHorizon;
	emoji: string;
	title: string;
	imageUrl: string;
	status: GoalStatus;
};

export type Goal = GoalDraft & { id: string };

export type VisionBoardImage = {
	id: string;
	imageUrl: string;
};

export type WeekDay =
	'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';

export type WorkoutDay = {
	day: WeekDay;
	emoji: string;
	text: string;
};

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export type MealIdea = {
	id: string;
	mealType: MealType;
	name: string;
};

export type GroceryCategory =
	| 'produce'
	| 'meat_seafood'
	| 'bread_bakery'
	| 'snacks'
	| 'frozen_foods'
	| 'grains_rice_pasta'
	| 'drinks'
	| 'sauces_dressing_condiments'
	| 'misc';

export type GroceryItem = MasterTodo & { category: GroceryCategory };

export type RecipeSummary = {
	id: string;
	title: string;
	mealType: MealType;
	imageUrl: string;
};

export type Recipe = RecipeSummary & {
	// One ingredient per line
	ingredients: string;
	instructions: string;
};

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

export type HabitMonthStat = { month: number; done: number; possible: number; rate: number };

export type HabitStat = {
	id: string;
	name: string;
	done: number;
	possible: number;
	rate: number;
	currentStreak: number;
	bestStreak: number;
};

export type HabitStats = { year: number; monthlyRates: HabitMonthStat[]; habits: HabitStat[] };

export type BookStats = {
	year: number;
	total: number;
	averageRating: number | null;
	perMonth: number[];
};

export type MediaStats = {
	year: number;
	movies: number;
	tvShows: number;
	averageRating: number | null;
	perMonth: number[];
};

export type PlannerStats = { weeks: { weekStart: string; total: number; done: number }[] };
