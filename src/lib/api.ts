import { toMonthParam } from '#lib/dates.ts';
import type {
	Book,
	BookDraft,
	BookStats,
	CalendarEvent,
	CalendarEventDraft,
	CalendarKind,
	DailyCheckInData,
	Goal,
	GoalDraft,
	Habit,
	HabitCategory,
	GroceryCategory,
	GroceryItem,
	HabitEntry,
	HabitStats,
	JournalEntry,
	JournalEntrySummary,
	MasterTodo,
	Media,
	MediaDraft,
	MediaKind,
	MediaStats,
	MealIdea,
	MealType,
	PackingItem,
	PackingItemDraft,
	PlannerDay,
	PlannerStats,
	PriorityHabit,
	ReadingList,
	ReadingListItem,
	Recipe,
	RecipeSummary,
	VisionBoardImage,
	Trip,
	TripDraft,
	WeekDay,
	WeekPlan,
	WorkoutDay,
	YearMonth
} from '#lib/types.ts';

const API_URL: string = import.meta.env.VITE_API_URL;

export class ApiError extends Error {
	constructor(
		readonly status: number,
		message: string
	) {
		super(message);
	}
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
	const response = await fetch(`${API_URL}${path}`, init);

	if (!response.ok) {
		// The backend returns a ProblemDetail ({ detail }) for business errors
		const problem = await response.json().catch(() => null);
		throw new ApiError(response.status, problem?.detail ?? `Error ${response.status}`);
	}

	// 204 responses have no body
	const body = await response.text();
	return (body ? JSON.parse(body) : undefined) as T;
}

const jsonBody = (payload: unknown): RequestInit => ({
	headers: { 'Content-Type': 'application/json' },
	body: JSON.stringify(payload)
});

export function fetchHabits(category: HabitCategory, signal?: AbortSignal): Promise<Habit[]> {
	return request(`/habits?category=${category}`, { signal });
}

export function fetchMonthEntries(month: YearMonth, signal?: AbortSignal): Promise<HabitEntry[]> {
	return request(`/habits/entries?month=${toMonthParam(month)}`, { signal });
}

export function createHabit(
	name: string,
	position: number,
	category: HabitCategory
): Promise<{ id: string }> {
	return request('/habits', { method: 'POST', ...jsonBody({ name, position, category }) });
}

export function renameHabit(habitId: string, name: string): Promise<void> {
	return request(`/habits/${habitId}/name`, { method: 'PUT', ...jsonBody({ name }) });
}

export function archiveHabit(habitId: string): Promise<void> {
	return request(`/habits/${habitId}/archive`, { method: 'POST' });
}

export function deleteHabit(habitId: string): Promise<void> {
	return request(`/habits/${habitId}`, { method: 'DELETE' });
}

export function setEntry(habitId: string, date: string, done: boolean): Promise<void> {
	return request(`/habits/${habitId}/entries/${date}`, { method: 'PUT', ...jsonBody({ done }) });
}

export function fetchCheckIn(date: string, signal?: AbortSignal): Promise<DailyCheckInData> {
	return request(`/check-ins/${date}`, { signal });
}

export function saveCheckIn(date: string, checkIn: DailyCheckInData): Promise<void> {
	return request(`/check-ins/${date}`, { method: 'PUT', ...jsonBody(checkIn) });
}

export function fetchEvents(
	calendar: CalendarKind,
	month: YearMonth,
	signal?: AbortSignal
): Promise<CalendarEvent[]> {
	return request(`/calendar-events?calendar=${calendar}&month=${toMonthParam(month)}`, { signal });
}

export function createEvent(
	calendar: CalendarKind,
	date: string,
	draft: CalendarEventDraft
): Promise<{ id: string }> {
	return request('/calendar-events', {
		method: 'POST',
		...jsonBody({ calendar, date, ...draft })
	});
}

export function updateEvent(eventId: string, draft: CalendarEventDraft): Promise<void> {
	return request(`/calendar-events/${eventId}`, { method: 'PUT', ...jsonBody(draft) });
}

export function deleteEvent(eventId: string): Promise<void> {
	return request(`/calendar-events/${eventId}`, { method: 'DELETE' });
}

export function fetchMasterTodos(signal?: AbortSignal): Promise<MasterTodo[]> {
	return request('/master-todos', { signal });
}

export function createMasterTodo(label: string): Promise<{ id: string }> {
	return request('/master-todos', { method: 'POST', ...jsonBody({ label }) });
}

export function updateMasterTodo(todoId: string, label: string, done: boolean): Promise<void> {
	return request(`/master-todos/${todoId}`, { method: 'PUT', ...jsonBody({ label, done }) });
}

export function deleteMasterTodo(todoId: string): Promise<void> {
	return request(`/master-todos/${todoId}`, { method: 'DELETE' });
}

export function fetchWeek(weekStart: string, signal?: AbortSignal): Promise<WeekPlan> {
	return request(`/planner/weeks/${weekStart}`, { signal });
}

export function addTask(weekStart: string, day: PlannerDay): Promise<{ id: string }> {
	return request('/planner/tasks', {
		method: 'POST',
		...jsonBody({ weekStart, day, label: '' })
	});
}

export function updateTask(taskId: string, label: string, done: boolean): Promise<void> {
	return request(`/planner/tasks/${taskId}`, { method: 'PUT', ...jsonBody({ label, done }) });
}

export function deleteTask(taskId: string): Promise<void> {
	return request(`/planner/tasks/${taskId}`, { method: 'DELETE' });
}

export function addHighlight(
	weekStart: string,
	day: PlannerDay,
	emoji: string
): Promise<{ id: string }> {
	return request('/planner/highlights', {
		method: 'POST',
		...jsonBody({ weekStart, day, emoji, text: '' })
	});
}

export function updateHighlight(highlightId: string, emoji: string, text: string): Promise<void> {
	return request(`/planner/highlights/${highlightId}`, {
		method: 'PUT',
		...jsonBody({ emoji, text })
	});
}

export function deleteHighlight(highlightId: string): Promise<void> {
	return request(`/planner/highlights/${highlightId}`, { method: 'DELETE' });
}

export function fetchJournalEntries(signal?: AbortSignal): Promise<JournalEntrySummary[]> {
	return request('/journal-entries', { signal });
}

export function fetchJournalEntry(entryId: string, signal?: AbortSignal): Promise<JournalEntry> {
	return request(`/journal-entries/${entryId}`, { signal });
}

export function createJournalEntry(title: string, content: string): Promise<{ id: string }> {
	return request('/journal-entries', { method: 'POST', ...jsonBody({ title, content }) });
}

export function saveJournalEntry(entryId: string, title: string, content: string): Promise<void> {
	return request(`/journal-entries/${entryId}`, {
		method: 'PUT',
		...jsonBody({ title, content })
	});
}

export function deleteJournalEntry(entryId: string): Promise<void> {
	return request(`/journal-entries/${entryId}`, { method: 'DELETE' });
}

export function fetchPriorityHabits(signal?: AbortSignal): Promise<PriorityHabit[]> {
	return request('/priority-habits', { signal });
}

export function createPriorityHabit(emoji: string): Promise<{ id: string }> {
	return request('/priority-habits', { method: 'POST', ...jsonBody({ emoji, text: '' }) });
}

export function updatePriorityHabit(habitId: string, emoji: string, text: string): Promise<void> {
	return request(`/priority-habits/${habitId}`, { method: 'PUT', ...jsonBody({ emoji, text }) });
}

export function deletePriorityHabit(habitId: string): Promise<void> {
	return request(`/priority-habits/${habitId}`, { method: 'DELETE' });
}

export function fetchNoteToSelf(signal?: AbortSignal): Promise<string> {
	return request<{ content: string }>('/note-to-self', { signal }).then((note) => note.content);
}

export function saveNoteToSelf(content: string): Promise<void> {
	return request('/note-to-self', { method: 'PUT', ...jsonBody({ content }) });
}

export function fetchGoals(signal?: AbortSignal): Promise<Goal[]> {
	return request('/goals', { signal });
}

export function createGoal(draft: GoalDraft): Promise<{ id: string }> {
	return request('/goals', { method: 'POST', ...jsonBody(draft) });
}

export function updateGoal(goalId: string, draft: GoalDraft): Promise<void> {
	return request(`/goals/${goalId}`, { method: 'PUT', ...jsonBody(draft) });
}

export function deleteGoal(goalId: string): Promise<void> {
	return request(`/goals/${goalId}`, { method: 'DELETE' });
}

export function fetchVisionBoardImages(signal?: AbortSignal): Promise<VisionBoardImage[]> {
	return request('/vision-board-images', { signal });
}

export function addVisionBoardImage(imageUrl: string): Promise<{ id: string }> {
	return request('/vision-board-images', { method: 'POST', ...jsonBody({ imageUrl }) });
}

export function removeVisionBoardImage(imageId: string): Promise<void> {
	return request(`/vision-board-images/${imageId}`, { method: 'DELETE' });
}

export function fetchWorkoutRoutine(signal?: AbortSignal): Promise<WorkoutDay[]> {
	return request('/workout-routine', { signal });
}

export function saveWorkoutDay(day: WeekDay, emoji: string, text: string): Promise<void> {
	return request(`/workout-routine/${day}`, { method: 'PUT', ...jsonBody({ emoji, text }) });
}

export function fetchMealIdeas(signal?: AbortSignal): Promise<MealIdea[]> {
	return request('/meal-ideas', { signal });
}

export function createMealIdea(mealType: MealType, name: string): Promise<{ id: string }> {
	return request('/meal-ideas', { method: 'POST', ...jsonBody({ mealType, name }) });
}

export function renameMealIdea(mealIdeaId: string, name: string): Promise<void> {
	return request(`/meal-ideas/${mealIdeaId}`, { method: 'PUT', ...jsonBody({ name }) });
}

export function deleteMealIdea(mealIdeaId: string): Promise<void> {
	return request(`/meal-ideas/${mealIdeaId}`, { method: 'DELETE' });
}

export function fetchGroceryItems(signal?: AbortSignal): Promise<GroceryItem[]> {
	return request('/grocery-items', { signal });
}

export function createGroceryItem(
	category: GroceryCategory,
	label: string
): Promise<{ id: string }> {
	return request('/grocery-items', { method: 'POST', ...jsonBody({ category, label }) });
}

export function updateGroceryItem(itemId: string, label: string, done: boolean): Promise<void> {
	return request(`/grocery-items/${itemId}`, { method: 'PUT', ...jsonBody({ label, done }) });
}

export function deleteGroceryItem(itemId: string): Promise<void> {
	return request(`/grocery-items/${itemId}`, { method: 'DELETE' });
}

export function fetchRecipes(signal?: AbortSignal): Promise<RecipeSummary[]> {
	return request('/recipes', { signal });
}

export function fetchRecipe(recipeId: string, signal?: AbortSignal): Promise<Recipe> {
	return request(`/recipes/${recipeId}`, { signal });
}

export function createRecipe(recipe: Omit<Recipe, 'id'>): Promise<{ id: string }> {
	return request('/recipes', { method: 'POST', ...jsonBody(recipe) });
}

export function saveRecipe(recipe: Recipe): Promise<void> {
	const { id, ...fields } = recipe;
	return request(`/recipes/${id}`, { method: 'PUT', ...jsonBody(fields) });
}

export function deleteRecipe(recipeId: string): Promise<void> {
	return request(`/recipes/${recipeId}`, { method: 'DELETE' });
}

export function fetchBooks(signal?: AbortSignal): Promise<Book[]> {
	return request('/books', { signal });
}

export function createBook(draft: BookDraft): Promise<{ id: string }> {
	return request('/books', { method: 'POST', ...jsonBody(draft) });
}

export function updateBook(bookId: string, draft: BookDraft): Promise<void> {
	return request(`/books/${bookId}`, { method: 'PUT', ...jsonBody(draft) });
}

export function deleteBook(bookId: string): Promise<void> {
	return request(`/books/${bookId}`, { method: 'DELETE' });
}

export function fetchReadingListItems(signal?: AbortSignal): Promise<ReadingListItem[]> {
	return request('/reading-list-items', { signal });
}

export function createReadingListItem(list: ReadingList, emoji: string): Promise<{ id: string }> {
	return request('/reading-list-items', { method: 'POST', ...jsonBody({ list, emoji, text: '' }) });
}

export function updateReadingListItem(itemId: string, emoji: string, text: string): Promise<void> {
	return request(`/reading-list-items/${itemId}`, { method: 'PUT', ...jsonBody({ emoji, text }) });
}

export function deleteReadingListItem(itemId: string): Promise<void> {
	return request(`/reading-list-items/${itemId}`, { method: 'DELETE' });
}

export function fetchMedia(signal?: AbortSignal): Promise<Media[]> {
	return request('/media', { signal });
}

export function createMedia(kind: MediaKind, draft: MediaDraft): Promise<{ id: string }> {
	return request('/media', { method: 'POST', ...jsonBody({ kind, ...draft }) });
}

export function updateMedia(mediaId: string, draft: MediaDraft): Promise<void> {
	return request(`/media/${mediaId}`, { method: 'PUT', ...jsonBody(draft) });
}

export function deleteMedia(mediaId: string): Promise<void> {
	return request(`/media/${mediaId}`, { method: 'DELETE' });
}

export function fetchTrips(signal?: AbortSignal): Promise<Trip[]> {
	return request('/trips', { signal });
}

export function createTrip(draft: TripDraft): Promise<{ id: string }> {
	return request('/trips', { method: 'POST', ...jsonBody(draft) });
}

export function updateTrip(tripId: string, draft: TripDraft): Promise<void> {
	return request(`/trips/${tripId}`, { method: 'PUT', ...jsonBody(draft) });
}

export function deleteTrip(tripId: string): Promise<void> {
	return request(`/trips/${tripId}`, { method: 'DELETE' });
}

export function fetchBucketListItems(signal?: AbortSignal): Promise<MasterTodo[]> {
	return request('/bucket-list-items', { signal });
}

export function createBucketListItem(label: string): Promise<{ id: string }> {
	return request('/bucket-list-items', { method: 'POST', ...jsonBody({ label }) });
}

export function updateBucketListItem(itemId: string, label: string, done: boolean): Promise<void> {
	return request(`/bucket-list-items/${itemId}`, { method: 'PUT', ...jsonBody({ label, done }) });
}

export function deleteBucketListItem(itemId: string): Promise<void> {
	return request(`/bucket-list-items/${itemId}`, { method: 'DELETE' });
}

export function fetchPackingItems(signal?: AbortSignal): Promise<PackingItem[]> {
	return request('/packing-items', { signal });
}

export function createPackingItem(draft: PackingItemDraft): Promise<{ id: string }> {
	return request('/packing-items', { method: 'POST', ...jsonBody(draft) });
}

export function updatePackingItem(
	itemId: string,
	draft: PackingItemDraft & { done: boolean }
): Promise<void> {
	return request(`/packing-items/${itemId}`, { method: 'PUT', ...jsonBody(draft) });
}

export function deletePackingItem(itemId: string): Promise<void> {
	return request(`/packing-items/${itemId}`, { method: 'DELETE' });
}

export function fetchHabitStats(year: number, signal?: AbortSignal): Promise<HabitStats> {
	return request(`/stats/habits?year=${year}`, { signal });
}

export function fetchBookStats(year: number, signal?: AbortSignal): Promise<BookStats> {
	return request(`/stats/books?year=${year}`, { signal });
}

export function fetchMediaStats(year: number, signal?: AbortSignal): Promise<MediaStats> {
	return request(`/stats/media?year=${year}`, { signal });
}

export function fetchPlannerStats(signal?: AbortSignal): Promise<PlannerStats> {
	return request('/stats/planner', { signal });
}
