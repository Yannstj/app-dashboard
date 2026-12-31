<script lang="ts">
	import { resolve } from '$app/paths';
	import { fetchHabits, fetchMonthEntries } from '#lib/habit/api.ts';
	import { fetchWorkoutRoutine } from '#lib/workout/api.ts';
	import { fetchEvents, fetchWeek } from '#lib/planner/api.ts';
	import { currentMonth, mondayOf, plannerDayOf, todayIso, weekDayOf } from '#lib/shared/dates.ts';
	import { changes } from '#lib/shared/changes.svelte.ts';
	import { createRunner } from '#lib/shared/errors.svelte.ts';
	import type { HabitCategory } from '#lib/habit/types.ts';
	import type { WorkoutDay } from '#lib/workout/types.ts';
	import type { CalendarEvent, PlannerHighlight, PlannerTask } from '#lib/planner/types.ts';

	const ROUTINE_CATEGORIES: HabitCategory[] = [
		'morning',
		'afternoon',
		'evening',
		'self_care',
		'supplement'
	];

	const today = todayIso();
	const dateLabel = new Date().toLocaleDateString('en-US', {
		weekday: 'long',
		month: 'long',
		day: 'numeric'
	});

	let tasks = $state<PlannerTask[]>([]);
	let highlights = $state<PlannerHighlight[]>([]);
	let events = $state<CalendarEvent[]>([]);
	// The workout of the day: the sessions logged in the workouts calendar, else the plan of the routine
	let sessions = $state<CalendarEvent[]>([]);
	let workout = $state<WorkoutDay | null>(null);
	let habitCount = $state(0);
	let habitsDone = $state(0);
	let routineCount = $state(0);
	let routinesDone = $state(0);

	const runner = createRunner();

	// Runs at load, then again after each write signalled by another component of the page
	$effect(() => {
		void changes.version;
		runner.run(async () => {
			const day = plannerDayOf();
			const month = currentMonth();
			const [week, monthEvents, monthSessions, workoutDays, habits, routines, entries] =
				await Promise.all([
					fetchWeek(mondayOf()),
					fetchEvents('general', month),
					fetchEvents('workouts', month),
					fetchWorkoutRoutine(),
					fetchHabits('tracker'),
					Promise.all(ROUTINE_CATEGORIES.map((category) => fetchHabits(category))),
					fetchMonthEntries(month)
				]);
			tasks = week.tasks.filter((task) => task.day === day);
			highlights = week.highlights.filter((highlight) => highlight.day === day);
			events = monthEvents.filter((event) => event.date === today);
			sessions = monthSessions.filter((session) => session.date === today);
			workout = workoutDays.find((candidate) => candidate.day === weekDayOf()) ?? null;
			const doneToday = new Set(
				entries.filter((entry) => entry.date === today && entry.done).map((entry) => entry.habitId)
			);
			habitCount = habits.length;
			habitsDone = habits.filter((habit) => doneToday.has(habit.id)).length;
			const routineHabits = routines.flat();
			routineCount = routineHabits.length;
			routinesDone = routineHabits.filter((habit) => doneToday.has(habit.id)).length;
		});
	});

	const cardClass = 'rounded-lg border border-slate-200 bg-surface p-4';
	const titleClass = 'mb-2 text-xs font-bold tracking-widest text-slate-400 uppercase';
	const emptyClass = 'text-sm text-slate-400';
</script>

<section class="mx-6 mt-6" aria-labelledby="today-title">
	<h2 id="today-title" class="mb-3 text-lg font-bold">Today · {dateLabel}</h2>

	<div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
		<div class={cardClass}>
			<h3 class={titleClass}>
				<a href={resolve('/planner')} class="hover:text-slate-600">Tasks</a>
			</h3>
			{#each tasks as task (task.id)}
				<p class={['text-sm', task.done && 'text-slate-400 line-through']}>
					{task.done ? '✓' : '○'}
					{task.label || 'Untitled task'}
				</p>
			{:else}
				<p class={emptyClass}>No tasks today</p>
			{/each}
		</div>

		<div class={cardClass}>
			<h3 class={titleClass}>Highlights</h3>
			{#each highlights as highlight (highlight.id)}
				<p class="text-sm">{highlight.emoji} {highlight.text}</p>
			{:else}
				<p class={emptyClass}>No highlights today</p>
			{/each}
		</div>

		<div class={cardClass}>
			<h3 class={titleClass}>Events</h3>
			{#each events as event (event.id)}
				<p class="text-sm">{event.startTime ? `${event.startTime} ` : ''}{event.title}</p>
			{:else}
				<p class={emptyClass}>No events today</p>
			{/each}
		</div>

		<div class={cardClass}>
			<h3 class={titleClass}>
				<a href={resolve('/workouts')} class="hover:text-slate-600">Workout</a>
			</h3>
			{#if sessions.length}
				{#each sessions as session (session.id)}
					<p class="text-sm">
						{session.status === 'done' ? '✓' : '○'}
						{session.startTime ? `${session.startTime} ` : ''}{session.title}
					</p>
				{/each}
			{:else if workout?.text}
				<p class="text-sm">{workout.emoji} {workout.text}</p>
			{:else}
				<p class={emptyClass}>Rest day</p>
			{/if}
			<h3 class={[titleClass, 'mt-4']}>
				<a href={resolve('/habits')} class="hover:text-slate-600">Habits</a>
			</h3>
			<p class="text-sm">{habitsDone} of {habitCount} done</p>
			<h3 class={[titleClass, 'mt-4']}>
				<a href={resolve('/routines')} class="hover:text-slate-600">Routines</a>
			</h3>
			<p class="text-sm">{routinesDone} of {routineCount} done</p>
		</div>
	</div>

	{#if runner.error}
		<p role="alert" class="mt-2 text-xs text-red-700">{runner.error}</p>
	{/if}
</section>
