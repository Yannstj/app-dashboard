<script lang="ts">
	import { notifyChange } from '#lib/shared/changes.svelte.ts';
	import { messageOf } from '#lib/shared/errors.svelte.ts';
	import { Calendar } from 'bits-ui';
	import { getLocalTimeZone, today, type DateValue } from '@internationalized/date';
	import BarbellIcon from 'phosphor-svelte/lib/BarbellIcon';
	import CaretLeftIcon from 'phosphor-svelte/lib/CaretLeftIcon';
	import CaretRightIcon from 'phosphor-svelte/lib/CaretRightIcon';
	import {
		createEvent,
		createPeriod,
		deleteEvent,
		deletePeriod,
		fetchEvents,
		fetchPeriods,
		updateEvent,
		updatePeriod
	} from '#lib/planner/api.ts';
	import { weekDayOf } from '#lib/shared/dates.ts';
	import type { WorkoutDay } from '#lib/workout/types.ts';
	import { chipClassOf } from '#lib/planner/event-status.ts';
	import { cellClassOf, dotClassOf } from '#lib/planner/period-color.ts';
	import type {
		CalendarEvent,
		CalendarEventDraft,
		CalendarKind,
		CalendarPeriod,
		CalendarPeriodDraft
	} from '#lib/planner/types.ts';
	import CalendarEventDialog from '#lib/planner/CalendarEventDialog.svelte';
	import CalendarPeriodDialog from '#lib/planner/CalendarPeriodDialog.svelte';
	import QuoteGarland from '#lib/layout/QuoteGarland.svelte';

	let {
		calendar = 'general',
		title = 'Monthly Overview',
		// Weekly workout routine, shown on each day of the workouts calendar as the plan
		routine = []
	}: { calendar?: CalendarKind; title?: string; routine?: WorkoutDay[] } = $props();

	const timeZone = getLocalTimeZone();

	// Displayed month: Bits UI drives it through this "placeholder" (any day of the visible month)
	let placeholder = $state<DateValue>(today(timeZone));
	let events = $state<CalendarEvent[]>([]);
	let periods = $state<CalendarPeriod[]>([]);
	let error = $state<string | null>(null);
	// Incremented after each write to reload the month via the effect below
	let reloads = $state(0);
	let dialog = $state<{ date: DateValue; event: CalendarEvent | null } | null>(null);
	// date: the clicked day, proposed as the first day of a new period
	let periodDialog = $state<{ date: DateValue; period: CalendarPeriod | null } | null>(null);

	const eventsByDate = $derived(Map.groupBy(events, (event) => event.date));
	// Periods and workout sessions only come into the general calendar
	const withPeriods = $derived(calendar === 'general');
	const calendars = $derived<CalendarKind[]>(withPeriods ? [calendar, 'workouts'] : [calendar]);
	const isSession = (event: CalendarEvent) => withPeriods && event.calendar === 'workouts';
	const plannedWorkoutOf = (date: DateValue) =>
		routine.find((workoutDay) => workoutDay.day === weekDayOf(date.toDate(timeZone)));
	// Of the periods that cover a day, the one that starts last is shown
	const periodOf = (date: DateValue) =>
		periods.findLast(
			(period) => period.startDate <= date.toString() && date.toString() <= period.endDate
		);
	// The grid also shows the last days of the previous month and the first days of the next one
	const visibleMonths = $derived(
		[-1, 0, 1].map((offset) => {
			const day = placeholder.add({ months: offset });
			return { year: day.year, month: day.month };
		})
	);
	async function load(signal: AbortSignal) {
		try {
			const [eventsByMonth, periodsByMonth] = await Promise.all([
				Promise.all(
					calendars.flatMap((kind) =>
						visibleMonths.map((visible) => fetchEvents(kind, visible, signal))
					)
				),
				Promise.all(
					visibleMonths.map((visible) => (withPeriods ? fetchPeriods(visible, signal) : []))
				)
			]);
			events = eventsByMonth.flat();
			// A period that spans several months comes back once per month
			periods = [
				...new Map(periodsByMonth.flat().map((period) => [period.id, period])).values()
			].sort((first, second) => first.startDate.localeCompare(second.startDate));
			error = null;
		} catch (cause) {
			if (!signal.aborted) error = messageOf(cause);
		}
	}

	// Re-runs on every month change or write; cancels the previous request
	$effect(() => {
		void reloads;
		const controller = new AbortController();
		load(controller.signal);
		return () => controller.abort();
	});

	async function write(action: () => Promise<unknown>) {
		dialog = null;
		periodDialog = null;
		try {
			await action();
		} catch (cause) {
			error = messageOf(cause);
			return;
		}
		reloads++;
		notifyChange();
	}

	const save = (draft: CalendarEventDraft) => {
		const { date, event } = dialog!;
		return write(() =>
			event ? updateEvent(event.id, draft) : createEvent(calendar, date.toString(), draft)
		);
	};
	const remove = () => {
		const { event } = dialog!;
		return write(() => deleteEvent(event!.id));
	};

	const savePeriod = (draft: CalendarPeriodDraft) => {
		const { period } = periodDialog!;
		return write(() => (period ? updatePeriod(period.id, draft) : createPeriod(draft)));
	};
	const removePeriod = () => {
		const { period } = periodDialog!;
		return write(() => deletePeriod(period!.id));
	};

	// A new entry is an event or a period: the dialog of the other kind replaces the current one
	const switchToPeriod = () => {
		periodDialog = { date: dialog!.date, period: null };
		dialog = null;
	};
	const switchToEvent = () => {
		dialog = { date: periodDialog!.date, event: null };
		periodDialog = null;
	};

	const shortDate = (isoDate: string) =>
		new Date(`${isoDate}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

	const dateLabel = (date: DateValue) =>
		date
			.toDate(timeZone)
			.toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
</script>

<section class="mx-6 mt-6 flex gap-4 overflow-hidden rounded-lg border border-slate-200 p-4">
	<QuoteGarland />

	<Calendar.Root
		type="single"
		readonly
		fixedWeeks
		locale="en-US"
		weekdayFormat="short"
		bind:placeholder
		class="flex flex-1 flex-col"
	>
		{#snippet children({ months, weekdays })}
			<Calendar.Header
				class="flex items-center justify-between border-b border-slate-200 px-6 py-4"
			>
				<h2 class="text-xl font-bold">{title}</h2>
				<div class="flex items-center gap-3">
					<Calendar.PrevButton>
						{#snippet child({ props })}
							<button {...props} aria-label="Previous month" class="rounded p-1 hover:bg-slate-100">
								<CaretLeftIcon class="size-4" />
							</button>
						{/snippet}
					</Calendar.PrevButton>
					<Calendar.Heading class="min-w-36 text-center text-sm font-medium capitalize" />
					<Calendar.NextButton>
						{#snippet child({ props })}
							<button {...props} aria-label="Next month" class="rounded p-1 hover:bg-slate-100">
								<CaretRightIcon class="size-4" />
							</button>
						{/snippet}
					</Calendar.NextButton>
					<button
						type="button"
						onclick={() => (placeholder = today(timeZone))}
						class="ml-2 rounded border border-slate-300 px-3 py-1 text-sm hover:bg-slate-100"
					>
						Today
					</button>
				</div>
			</Calendar.Header>

			{#if error}
				<p role="alert" class="mx-6 mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
					{error}
				</p>
			{/if}

			<!-- Legend of the periods of the month, above the grid: click one to edit or delete it -->
			{#if periods.length}
				<ul class="flex flex-wrap gap-2 px-6 py-3" aria-label="Periods of the month">
					{#each periods as period (period.id)}
						<li>
							<button
								type="button"
								onclick={() => (periodDialog = { date: placeholder, period })}
								class="flex items-center gap-2 rounded-full border border-slate-200 px-3 py-1 text-xs hover:bg-slate-100"
							>
								<span class={['size-3 rounded-full', dotClassOf(period.color)]}></span>
								{period.label}
								<span class="text-slate-500">
									{shortDate(period.startDate)} – {shortDate(period.endDate)}
								</span>
							</button>
						</li>
					{/each}
				</ul>
			{/if}

			{#each months as visibleMonth (visibleMonth.value.toString())}
				<Calendar.Grid class="w-full table-fixed border-collapse">
					<Calendar.GridHead>
						<Calendar.GridRow>
							{#each weekdays as weekday (weekday)}
								<Calendar.HeadCell
									class="border-b border-slate-200 py-2 text-xs font-medium text-slate-400"
								>
									{weekday}
								</Calendar.HeadCell>
							{/each}
						</Calendar.GridRow>
					</Calendar.GridHead>
					<Calendar.GridBody>
						{#each visibleMonth.weeks as week, weekIndex (weekIndex)}
							<Calendar.GridRow>
								{#each week as date (date.toString())}
									{@const period = periodOf(date)}
									<Calendar.Cell
										{date}
										month={visibleMonth.value}
										class="relative h-28 border-r border-b border-slate-100 p-0 align-top {period
											? cellClassOf(period.color)
											: ''}"
									>
										<!-- The whole cell is clickable; event badges sit on top -->
										<Calendar.Day
											onclick={() => (dialog = { date, event: null })}
											class="group absolute inset-0 cursor-pointer p-2 text-left text-sm hover:bg-slate-900/5"
										>
											<span
												class="inline-flex size-7 items-center justify-center rounded-full group-data-outside-month:text-slate-300 group-data-today:bg-red-500 group-data-today:font-semibold group-data-today:text-white"
											>
												{date.day}
											</span>
										</Calendar.Day>
										<div class="relative z-10 mt-10 flex flex-col gap-0.5 px-1">
											{#if plannedWorkoutOf(date)?.text}
												{@const planned = plannedWorkoutOf(date)!}
												<p class="truncate px-1.5 text-xs text-slate-400">
													{planned.emoji}
													{planned.text}
												</p>
											{/if}
											{#each eventsByDate.get(date.toString()) ?? [] as event (event.id)}
												<button
													type="button"
													onclick={() => (dialog = { date, event })}
													class={[
														'flex w-full items-center gap-1 truncate rounded px-1.5 py-0.5 text-left text-xs font-medium hover:opacity-80',
														isSession(event)
															? 'bg-emerald-100 text-emerald-800'
															: chipClassOf(event.status)
													]}
												>
													{#if isSession(event)}
														<BarbellIcon class="size-3 shrink-0" />
													{/if}
													<span class="truncate">
														{event.startTime ? `${event.startTime} ` : ''}{event.title}
													</span>
												</button>
											{/each}
										</div>
									</Calendar.Cell>
								{/each}
							</Calendar.GridRow>
						{/each}
					</Calendar.GridBody>
				</Calendar.Grid>
			{/each}
		{/snippet}
	</Calendar.Root>
</section>

{#if dialog}
	<CalendarEventDialog
		dateLabel={dateLabel(dialog.date)}
		event={dialog.event}
		onsave={save}
		ondelete={remove}
		onswitch={withPeriods && !dialog.event ? switchToPeriod : undefined}
		onclose={() => (dialog = null)}
	/>
{/if}

{#if periodDialog}
	<CalendarPeriodDialog
		period={periodDialog.period}
		defaultDate={periodDialog.date.toString()}
		onsave={savePeriod}
		ondelete={removePeriod}
		onswitch={periodDialog.period ? undefined : switchToEvent}
		onclose={() => (periodDialog = null)}
	/>
{/if}
