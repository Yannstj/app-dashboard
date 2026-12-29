import type { EmojiNote, MasterTodo } from '#lib/shared/types.ts';

export type EventStatus = 'in_progress' | 'done' | 'planned' | 'not_started';

export type CalendarKind = 'general' | 'workouts';

export type CalendarEvent = {
	id: string;
	calendar: CalendarKind;
	date: string;
	// "HH:mm"; no start time means all day, an end time needs a start time
	startTime: string | null;
	endTime: string | null;
	title: string;
	status: EventStatus;
	comment: string | null;
};

export type CalendarEventDraft = Pick<
	CalendarEvent,
	'startTime' | 'endTime' | 'title' | 'status' | 'comment'
>;

export type PeriodColor = 'pink' | 'peach' | 'yellow' | 'green' | 'blue' | 'violet';

// A range of days colored in the general calendar (holidays, work, courses…)
export type CalendarPeriod = {
	id: string;
	label: string;
	color: PeriodColor;
	startDate: string;
	endDate: string;
};

export type CalendarPeriodDraft = Omit<CalendarPeriod, 'id'>;

// Planner slots: Monday to Friday, then the weekend grouped
export type PlannerDay = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'weekend';

export type PlannerTask = MasterTodo & { day: PlannerDay };

export type PlannerHighlight = EmojiNote & { day: PlannerDay };

export type WeekPlan = {
	tasks: PlannerTask[];
	highlights: PlannerHighlight[];
};
