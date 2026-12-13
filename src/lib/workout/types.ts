export type WeekDay =
	'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';

export type WorkoutDay = {
	day: WeekDay;
	emoji: string;
	text: string;
};
