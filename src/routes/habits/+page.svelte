<script lang="ts">
	import CaretLeftIcon from 'phosphor-svelte/lib/CaretLeftIcon';
	import CaretRightIcon from 'phosphor-svelte/lib/CaretRightIcon';
	import PlusIcon from 'phosphor-svelte/lib/PlusIcon';
	import {
		archiveHabit,
		createHabit,
		deleteHabit,
		fetchHabits,
		fetchMonthEntries,
		renameHabit,
		setEntry
	} from '#lib/api.ts';
	import HabitCheckbox from '#lib/components/HabitCheckbox.svelte';
	import HabitHeader from '#lib/components/HabitHeader.svelte';
	import HabitTiles from '#lib/components/HabitTiles.svelte';
	import PageBanner from '#lib/components/PageBanner.svelte';
	import PriorityHabits from '#lib/components/PriorityHabits.svelte';
	import {
		currentMonth,
		daysInMonth,
		monthLabel,
		shiftMonth,
		todayIso,
		toIsoDate,
		weekdayLabel
	} from '#lib/dates.ts';
	import type { Habit } from '#lib/types.ts';

	let month = $state(currentMonth());
	let habits = $state<Habit[]>([]);
	let doneByKey = $state<Record<string, boolean>>({});
	let loading = $state(true);
	let error = $state<string | null>(null);
	let newHabitName = $state('');

	const today = todayIso();
	const days = $derived(Array.from({ length: daysInMonth(month) }, (_, index) => index + 1));

	const entryKey = (habitId: string, date: string) => `${habitId}|${date}`;
	const messageOf = (cause: unknown) => (cause instanceof Error ? cause.message : String(cause));

	// Se relance à chaque changement de mois ; annule la requête précédente
	// pour qu'une réponse lente n'écrase pas celle du mois affiché
	$effect(() => {
		const controller = new AbortController();
		const requested = month;

		loading = true;
		error = null;

		Promise.all([
			fetchHabits('tracker', controller.signal),
			fetchMonthEntries(requested, controller.signal)
		])
			.then(([loadedHabits, entries]) => {
				habits = loadedHabits;
				doneByKey = Object.fromEntries(
					entries.map((entry) => [entryKey(entry.habitId, entry.date), entry.done])
				);
				loading = false;
			})
			.catch((cause) => {
				if (controller.signal.aborted) return;
				error = messageOf(cause);
				loading = false;
			});

		return () => controller.abort();
	});

	async function toggle(habit: Habit, date: string, done: boolean) {
		const key = entryKey(habit.id, date);
		const previous = doneByKey[key] ?? false;

		doneByKey[key] = done;
		try {
			await setEntry(habit.id, date, done);
		} catch (cause) {
			doneByKey[key] = previous;
			error = messageOf(cause);
		}
	}

	async function rename(habit: Habit, name: string) {
		try {
			await renameHabit(habit.id, name);
			habit.name = name;
			error = null;
		} catch (cause) {
			error = messageOf(cause);
		}
	}

	async function archive(habit: Habit) {
		try {
			await archiveHabit(habit.id);
			habits = habits.filter((candidate) => candidate.id !== habit.id);
			error = null;
		} catch (cause) {
			error = messageOf(cause);
		}
	}

	async function remove(habit: Habit) {
		try {
			await deleteHabit(habit.id);
			habits = habits.filter((candidate) => candidate.id !== habit.id);
			error = null;
		} catch (cause) {
			error = messageOf(cause);
		}
	}

	async function addHabit(event: SubmitEvent) {
		event.preventDefault();
		const name = newHabitName.trim();
		if (!name) return;

		const nextPosition = Math.max(0, ...habits.map((habit) => habit.position)) + 1;
		try {
			await createHabit(name, nextPosition, 'tracker');
			habits = await fetchHabits('tracker');
			newHabitName = '';
			error = null;
		} catch (cause) {
			error = messageOf(cause);
		}
	}
</script>

<PageBanner title="Habit Tracker" />

<div class="mx-6 mt-8">
	<HabitTiles />
</div>

<div class="mx-6 mt-10 grid items-start gap-10 lg:grid-cols-[20rem_1fr]">
	<div class="flex flex-col gap-10">
		<PriorityHabits />
		<div
			class="flex aspect-[4/3] items-end rounded bg-[#5d5454] p-6 font-serif text-2xl leading-tight text-white"
		>
			Little things make big things happen
		</div>
	</div>

	<section class="min-w-0">
		<header class="mb-4 flex flex-wrap items-center justify-between gap-4">
			<h2 class="text-3xl font-bold">Track</h2>

			<div class="flex items-center gap-2">
				<button
					type="button"
					onclick={() => (month = shiftMonth(month, -1))}
					aria-label="Mois précédent"
					class="rounded-md border border-slate-300 p-2 hover:bg-slate-100"
				>
					<CaretLeftIcon class="size-4" />
				</button>
				<span class="min-w-40 text-center font-medium capitalize">{monthLabel(month)}</span>
				<button
					type="button"
					onclick={() => (month = shiftMonth(month, 1))}
					aria-label="Mois suivant"
					class="rounded-md border border-slate-300 p-2 hover:bg-slate-100"
				>
					<CaretRightIcon class="size-4" />
				</button>
			</div>
		</header>

		<form onsubmit={addHabit} class="mb-4 flex gap-2">
			<input
				bind:value={newHabitName}
				maxlength="50"
				placeholder="Nouvelle habitude"
				aria-label="Nom de la nouvelle habitude"
				class="w-64 rounded-md border border-slate-300 px-3 py-2"
			/>
			<button
				type="submit"
				class="flex items-center gap-1 rounded-md bg-blue-600 px-3 py-2 text-white hover:bg-blue-700"
			>
				<PlusIcon weight="bold" class="size-4" />
				Ajouter
			</button>
		</form>

		{#if error}
			<p role="alert" class="mb-4 rounded-md bg-red-50 px-3 py-2 text-red-700">{error}</p>
		{/if}

		{#if loading}
			<p class="text-slate-500">Chargement…</p>
		{:else if habits.length === 0}
			<p class="text-slate-500">Aucune habitude pour le moment : ajoute-en une ci-dessus.</p>
		{:else}
			<div class="overflow-x-auto">
				<table class="w-full border-collapse text-sm">
					<thead>
						<tr class="border-b border-slate-200">
							<th class="px-3 py-2 text-left font-normal text-slate-500">Date</th>
							{#each habits as habit (habit.id)}
								<th class="px-3 py-2 text-center font-normal text-slate-700">
									<HabitHeader
										name={habit.name}
										onrename={(name) => rename(habit, name)}
										onarchive={() => archive(habit)}
										ondelete={() => remove(habit)}
									/>
								</th>
							{/each}
						</tr>
					</thead>
					<tbody>
						{#each days as day (day)}
							{@const date = toIsoDate(month, day)}
							<tr class={['border-b border-slate-100', date === today && 'bg-blue-50']}>
								<th scope="row" class="px-3 py-1.5 text-left font-normal text-slate-600">
									<span class="inline-block w-6 font-medium text-slate-900">{day}</span>
									{weekdayLabel(month, day)}
								</th>
								{#each habits as habit (habit.id)}
									<td class="px-3 py-1.5">
										<div class="flex justify-center">
											<HabitCheckbox
												checked={doneByKey[entryKey(habit.id, date)] ?? false}
												label={`${habit.name}, ${date}`}
												onchange={(done) => toggle(habit, date, done)}
											/>
										</div>
									</td>
								{/each}
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/if}
	</section>
</div>
<div class="h-8"></div>
