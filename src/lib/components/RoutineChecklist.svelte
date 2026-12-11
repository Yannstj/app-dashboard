<script lang="ts">
	import { onMount } from 'svelte';
	import ArchiveIcon from 'phosphor-svelte/lib/ArchiveIcon';
	import PlusIcon from 'phosphor-svelte/lib/PlusIcon';
	import {
		archiveHabit,
		createHabit,
		fetchHabits,
		fetchMonthEntries,
		renameHabit,
		setEntry
	} from '#lib/api.ts';
	import { currentMonth, todayIso } from '#lib/dates.ts';
	import type { Habit, HabitCategory } from '#lib/types.ts';
	import HabitCheckbox from './HabitCheckbox.svelte';

	let { title, category }: { title: string; category: Exclude<HabitCategory, 'tracker'> } =
		$props();

	const today = todayIso();

	let habits = $state<Habit[]>([]);
	let doneById = $state<Record<string, boolean>>({});
	let error = $state<string | null>(null);

	const messageOf = (cause: unknown) => (cause instanceof Error ? cause.message : String(cause));

	async function run(action: () => Promise<void>) {
		try {
			await action();
			error = null;
		} catch (cause) {
			error = messageOf(cause);
		}
	}

	onMount(() =>
		run(async () => {
			const [loadedHabits, entries] = await Promise.all([
				fetchHabits(category),
				fetchMonthEntries(currentMonth())
			]);
			habits = loadedHabits;
			doneById = Object.fromEntries(
				entries.filter((entry) => entry.date === today).map((entry) => [entry.habitId, entry.done])
			);
		})
	);

	async function toggle(habit: Habit, done: boolean) {
		const previous = doneById[habit.id] ?? false;
		doneById[habit.id] = done;
		await run(async () => {
			try {
				await setEntry(habit.id, today, done);
			} catch (cause) {
				doneById[habit.id] = previous;
				throw cause;
			}
		});
	}

	async function rename(habit: Habit, input: HTMLInputElement) {
		const name = input.value.trim();
		if (!name) {
			input.value = habit.name;
			return;
		}
		if (name === habit.name) return;
		await run(async () => {
			await renameHabit(habit.id, name);
			habit.name = name;
		});
	}

	async function archive(habit: Habit) {
		await run(async () => {
			await archiveHabit(habit.id);
			habits = habits.filter((candidate) => candidate.id !== habit.id);
		});
	}

	async function add() {
		const nextPosition = Math.max(0, ...habits.map((habit) => habit.position)) + 1;
		await run(async () => {
			await createHabit('Nouvelle tâche', nextPosition, category);
			habits = await fetchHabits(category);
		});
	}
</script>

<div class="min-w-44">
	<h3 class="mb-2 font-semibold">{title}</h3>

	<ul class="mb-3 flex flex-col gap-1">
		{#each habits as habit (habit.id)}
			<li class="group flex items-center gap-2 text-sm">
				<HabitCheckbox
					checked={doneById[habit.id] ?? false}
					label={habit.name}
					onchange={(done) => toggle(habit, done)}
				/>
				<input
					value={habit.name}
					maxlength="50"
					aria-label={`Nom de la tâche ${habit.name}`}
					onchange={(event) => rename(habit, event.currentTarget)}
					class={[
						'w-full bg-transparent outline-none',
						doneById[habit.id] && 'text-slate-400 line-through'
					]}
				/>
				<button
					type="button"
					onclick={() => archive(habit)}
					aria-label={`Archiver ${habit.name}`}
					class="rounded p-1 text-slate-400 opacity-0 group-hover:opacity-100 hover:bg-slate-100 focus-visible:opacity-100"
				>
					<ArchiveIcon class="size-4" />
				</button>
			</li>
		{/each}
	</ul>

	<button
		type="button"
		onclick={add}
		class="flex items-center gap-1 rounded border border-slate-300 px-3 py-1 text-sm hover:bg-slate-100"
	>
		<PlusIcon class="size-4" />
		New Habit
	</button>

	{#if error}
		<p role="alert" class="mt-2 text-xs text-red-700">{error}</p>
	{/if}
</div>
