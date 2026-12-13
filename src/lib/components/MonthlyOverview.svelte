<script lang="ts">
	import { messageOf } from '#lib/errors.svelte.ts';
	import { Calendar } from 'bits-ui';
	import { getLocalTimeZone, today, type DateValue } from '@internationalized/date';
	import CaretLeftIcon from 'phosphor-svelte/lib/CaretLeftIcon';
	import CaretRightIcon from 'phosphor-svelte/lib/CaretRightIcon';
	import { createEvent, deleteEvent, fetchEvents, updateEvent } from '#lib/api.ts';
	import { chipClassOf } from '#lib/event-status.ts';
	import type { CalendarEvent, CalendarEventDraft, CalendarKind } from '#lib/types.ts';
	import EventDialog from './EventDialog.svelte';
	import QuoteGarland from './QuoteGarland.svelte';

	let {
		calendar = 'general',
		title = 'Monthly Overview'
	}: { calendar?: CalendarKind; title?: string } = $props();

	const timeZone = getLocalTimeZone();

	// Mois affiché : Bits UI le pilote via ce "placeholder" (n'importe quel jour du mois visible)
	let placeholder = $state<DateValue>(today(timeZone));
	let events = $state<CalendarEvent[]>([]);
	let error = $state<string | null>(null);
	// Incrémenté après chaque écriture pour recharger le mois par l'effet ci-dessous
	let reloads = $state(0);
	let dialog = $state<{ date: DateValue; event: CalendarEvent | null } | null>(null);

	const month = $derived({ year: placeholder.year, month: placeholder.month });
	const eventsByDate = $derived(Map.groupBy(events, (event) => event.date));
	async function load(signal: AbortSignal) {
		try {
			events = await fetchEvents(calendar, month, signal);
			error = null;
		} catch (cause) {
			if (!signal.aborted) error = messageOf(cause);
		}
	}

	// Se relance à chaque changement de mois ou écriture ; annule la requête précédente
	$effect(() => {
		void reloads;
		const controller = new AbortController();
		load(controller.signal);
		return () => controller.abort();
	});

	async function write(action: () => Promise<unknown>) {
		dialog = null;
		try {
			await action();
		} catch (cause) {
			error = messageOf(cause);
			return;
		}
		reloads++;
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

	const dateLabel = (date: DateValue) =>
		date
			.toDate(timeZone)
			.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
</script>

<section class="mx-6 mt-6 flex gap-4 overflow-hidden rounded-lg border border-slate-200 p-4">
	<QuoteGarland />

	<Calendar.Root
		type="single"
		readonly
		fixedWeeks
		locale="fr-FR"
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
							<button {...props} aria-label="Mois précédent" class="rounded p-1 hover:bg-slate-100">
								<CaretLeftIcon class="size-4" />
							</button>
						{/snippet}
					</Calendar.PrevButton>
					<Calendar.Heading class="min-w-36 text-center text-sm font-medium capitalize" />
					<Calendar.NextButton>
						{#snippet child({ props })}
							<button {...props} aria-label="Mois suivant" class="rounded p-1 hover:bg-slate-100">
								<CaretRightIcon class="size-4" />
							</button>
						{/snippet}
					</Calendar.NextButton>
					<button
						type="button"
						onclick={() => (placeholder = today(timeZone))}
						class="ml-2 rounded border border-slate-300 px-3 py-1 text-sm hover:bg-slate-100"
					>
						Aujourd'hui
					</button>
				</div>
			</Calendar.Header>

			{#if error}
				<p role="alert" class="mx-6 mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
					{error}
				</p>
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
									<Calendar.Cell
										{date}
										month={visibleMonth.value}
										class="relative h-28 border-r border-b border-slate-100 p-0 align-top"
									>
										<!-- La case entière est cliquable ; les pastilles d'événements passent au-dessus -->
										<Calendar.Day
											onclick={() => (dialog = { date, event: null })}
											class="group absolute inset-0 cursor-pointer p-2 text-left text-sm hover:bg-slate-50"
										>
											<span
												class="inline-flex size-7 items-center justify-center rounded-full group-data-outside-month:text-slate-300 group-data-today:bg-red-500 group-data-today:font-semibold group-data-today:text-white"
											>
												{date.day}
											</span>
										</Calendar.Day>
										<div class="relative z-10 mt-10 flex flex-col gap-0.5 px-1">
											{#each eventsByDate.get(date.toString()) ?? [] as event (event.id)}
												<button
													type="button"
													onclick={() => (dialog = { date, event })}
													class={[
														'w-full truncate rounded px-1.5 py-0.5 text-left text-xs font-medium hover:opacity-80',
														chipClassOf(event.status)
													]}
												>
													{event.title}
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
	<EventDialog
		dateLabel={dateLabel(dialog.date)}
		event={dialog.event}
		onsave={save}
		ondelete={remove}
		onclose={() => (dialog = null)}
	/>
{/if}
