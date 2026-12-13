import type { EmojiNote, MasterTodo } from '#lib/shared/types.ts';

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

// Planner slots: Monday to Friday, then the weekend grouped
export type PlannerDay = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'weekend';

export type PlannerTask = MasterTodo & { day: PlannerDay };

export type PlannerHighlight = EmojiNote & { day: PlannerDay };

export type WeekPlan = {
	tasks: PlannerTask[];
	highlights: PlannerHighlight[];
};
