<script lang="ts">
	import { notifyChange } from '#lib/shared/changes.svelte.ts';
	import { createRunner } from '#lib/shared/errors.svelte.ts';
	import { onMount } from 'svelte';
	import EyeSlashIcon from 'phosphor-svelte/lib/EyeSlashIcon';
	import PlusIcon from 'phosphor-svelte/lib/PlusIcon';
	import TrashIcon from 'phosphor-svelte/lib/TrashIcon';
	import {
		archiveHabit,
		createHabit,
		deleteHabit,
		fetchHabits,
		fetchMonthEntries,
		renameHabit,
		setEntry
	} from '#lib/habit/api.ts';
	import { monthOf, todayIso } from '#lib/shared/dates.ts';
	import type { Habit, HabitCategory } from '#lib/habit/types.ts';
	import ConfirmDeleteDialog from '#lib/shared/ConfirmDeleteDialog.svelte';
	import HabitCheckbox from '#lib/shared/HabitCheckbox.svelte';

	// The day shown: the caller recreates the component to change it
	let {
		title,
		category,
		date = todayIso()
	}: { title: string; category: Exclude<HabitCategory, 'tracker'>; date?: string } = $props();

	let habits = $state<Habit[]>([]);
	let doneById = $state<Record<string, boolean>>({});
	let habitToDelete = $state<Habit | null>(null);

	const runner = createRunner();
	const run = runner.run;

	onMount(() =>
		run(async () => {
			const [loadedHabits, entries] = await Promise.all([
				fetchHabits(category),
				fetchMonthEntries(monthOf(date))
			]);
			habits = loadedHabits;
			doneById = Object.fromEntries(
				entries.filter((entry) => entry.date === date).map((entry) => [entry.habitId, entry.done])
			);
		})
	);

	async function toggle(habit: Habit, done: boolean) {
		const previous = doneById[habit.id] ?? false;
		doneById[habit.id] = done;
		await run(async () => {
			try {
				await setEntry(habit.id, date, done);
				notifyChange();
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
			notifyChange();
		});
	}

	async function remove(habit: Habit) {
		await run(async () => {
			await deleteHabit(habit.id);
			habits = habits.filter((candidate) => candidate.id !== habit.id);
			notifyChange();
		});
	}

	async function add() {
		const nextPosition = Math.max(0, ...habits.map((habit) => habit.position)) + 1;
		await run(async () => {
			await createHabit('New task', nextPosition, category);
			habits = await fetchHabits(category);
			notifyChange();
		});
	}
</script>

<div class="min-w-44">
	<h3 class="mb-2 font-semibold">{title}</h3>

	<ul class="mb-3 flex flex-col gap-1">
		{#each habits as habit (habit.id)}
			<li class="flex items-center gap-2 text-sm">
				<HabitCheckbox
					checked={doneById[habit.id] ?? false}
					label={habit.name}
					onchange={(done) => toggle(habit, done)}
				/>
				<input
					value={habit.name}
					maxlength="50"
					aria-label={`Task name ${habit.name}`}
					onchange={(event) => rename(habit, event.currentTarget)}
					class={[
						// Sized to the name where the browser supports it, so the icons stay next to it
						'field-sizing-content max-w-64 min-w-24 bg-transparent outline-none',
						doneById[habit.id] && 'text-slate-400 line-through'
					]}
				/>
				<div class="flex shrink-0 items-center">
					<button
						type="button"
						onclick={() => (habitToDelete = habit)}
						aria-label={`Delete ${habit.name}`}
						title="Delete permanently"
						class="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
					>
						<TrashIcon class="size-4" />
					</button>
					<button
						type="button"
						onclick={() => archive(habit)}
						aria-label={`Archive ${habit.name}`}
						title="Archive (hide but keep history)"
						class="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
					>
						<EyeSlashIcon class="size-4" />
					</button>
				</div>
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

	{#if runner.error}
		<p role="alert" class="mt-2 text-xs text-red-700">{runner.error}</p>
	{/if}
</div>

<ConfirmDeleteDialog
	bind:open={() => habitToDelete !== null, () => (habitToDelete = null)}
	title={`Delete “${habitToDelete?.name ?? ''}”?`}
	description="The habit and its entire history will be permanently deleted. To hide it and keep the data, use Archive instead."
	onconfirm={() => habitToDelete && remove(habitToDelete)}
/>
