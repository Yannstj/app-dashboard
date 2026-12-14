<script lang="ts">
	import { createRunner, messageOf } from '#lib/shared/errors.svelte.ts';
	import SparkleIcon from 'phosphor-svelte/lib/SparkleIcon';
	import {
		addHighlight,
		addTask,
		deleteHighlight,
		deleteTask,
		fetchWeek,
		updateHighlight,
		updateTask
	} from '#lib/planner/api.ts';
	import type { PlannerDay, PlannerHighlight, PlannerTask } from '#lib/planner/types.ts';
	import type { MasterTodo } from '#lib/shared/types.ts';
	import HighlightCard from '#lib/shared/HighlightCard.svelte';
	import TaskList from '#lib/shared/TaskList.svelte';

	let { weekStart }: { weekStart: string } = $props();

	const DAYS: { day: PlannerDay; title: string }[] = [
		{ day: 'monday', title: 'Monday' },
		{ day: 'tuesday', title: 'Tuesday' },
		{ day: 'wednesday', title: 'Wednesday' },
		{ day: 'thursday', title: 'Thursday' },
		{ day: 'friday', title: 'Friday' },
		{ day: 'weekend', title: 'Weekend To Do' }
	];
	const DEFAULT_EMOJI = '✨';

	let tasks = $state<PlannerTask[]>([]);
	let highlights = $state<PlannerHighlight[]>([]);

	const runner = createRunner();
	const run = runner.run;

	// Re-runs on every week change; cancels the previous request
	$effect(() => {
		tasks = [];
		highlights = [];
		const controller = new AbortController();
		fetchWeek(weekStart, controller.signal).then(
			(plan) => {
				tasks = plan.tasks;
				highlights = plan.highlights;
				runner.error = null;
			},
			(cause) => {
				if (!controller.signal.aborted) runner.error = messageOf(cause);
			}
		);
		return () => controller.abort();
	});

	const addTaskTo = (day: PlannerDay) =>
		run(async () => {
			const week = weekStart;
			const { id } = await addTask(week, day);
			// The user may have changed week while the request was running
			if (week === weekStart) tasks.push({ id, day, label: '', done: false });
		});

	async function toggleTask(task: MasterTodo, done: boolean) {
		const wasDone = task.done;
		task.done = done;
		await run(async () => {
			try {
				await updateTask(task.id, task.label, done);
			} catch (cause) {
				task.done = wasDone;
				throw cause;
			}
		});
	}

	const renameTask = (task: MasterTodo, label: string) => {
		if (label === task.label) return;
		return run(async () => {
			await updateTask(task.id, label, task.done);
			task.label = label;
		});
	};

	const removeTask = (task: MasterTodo) =>
		run(async () => {
			await deleteTask(task.id);
			tasks = tasks.filter((candidate) => candidate.id !== task.id);
		});

	const addHighlightTo = (day: PlannerDay) =>
		run(async () => {
			const week = weekStart;
			const { id } = await addHighlight(week, day, DEFAULT_EMOJI);
			if (week === weekStart) highlights.push({ id, day, emoji: DEFAULT_EMOJI, text: '' });
		});

	const changeHighlight = (highlight: PlannerHighlight, emoji: string, text: string) => {
		if (!emoji || (emoji === highlight.emoji && text === highlight.text)) return;
		return run(async () => {
			await updateHighlight(highlight.id, emoji, text);
			highlight.emoji = emoji;
			highlight.text = text;
		});
	};

	const removeHighlight = (highlight: PlannerHighlight) =>
		run(async () => {
			await deleteHighlight(highlight.id);
			highlights = highlights.filter((candidate) => candidate.id !== highlight.id);
		});
</script>

<div class="grid items-start gap-x-8 gap-y-10 md:grid-cols-2 xl:grid-cols-3">
	{#each DAYS as { day, title } (day)}
		<section>
			<h2 class="mb-4 text-2xl font-semibold">{title}</h2>

			<div class="mb-4 flex flex-col gap-3">
				{#each highlights.filter((highlight) => highlight.day === day) as highlight (highlight.id)}
					<HighlightCard {highlight} onchange={changeHighlight} onremove={removeHighlight} />
				{/each}
				<button
					type="button"
					onclick={() => addHighlightTo(day)}
					class="flex items-center gap-1 self-start rounded px-2 py-1 text-sm text-slate-400 hover:bg-slate-100 hover:text-slate-700"
				>
					<SparkleIcon class="size-4" />
					Add Highlight
				</button>
			</div>

			<TaskList
				tasks={tasks.filter((task) => task.day === day)}
				onadd={() => addTaskTo(day)}
				ontoggle={toggleTask}
				onrename={renameTask}
				onremove={removeTask}
			/>
		</section>
	{/each}
</div>

{#if runner.error}
	<p role="alert" class="mt-4 text-sm text-red-700">{runner.error}</p>
{/if}
