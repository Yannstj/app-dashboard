<script lang="ts">
	import { onMount } from 'svelte';
	import { fetchWorkoutRoutine, saveWorkoutDay } from '#lib/api.ts';
	import type { WeekDay, WorkoutDay } from '#lib/types.ts';

	// Les classes sont écrites en entier : Tailwind ne détecte pas celles construites dynamiquement
	const DAYS: { day: WeekDay; title: string; cardClass: string }[] = [
		{ day: 'monday', title: 'Monday', cardClass: 'bg-red-100' },
		{ day: 'tuesday', title: 'Tuesday', cardClass: 'bg-orange-100' },
		{ day: 'wednesday', title: 'Wednesday', cardClass: 'bg-yellow-100' },
		{ day: 'thursday', title: 'Thursday', cardClass: 'bg-green-100' },
		{ day: 'friday', title: 'Friday', cardClass: 'bg-blue-100' },
		{ day: 'saturday', title: 'Saturday', cardClass: 'bg-purple-100' },
		{ day: 'sunday', title: 'Sunday', cardClass: 'bg-pink-100' }
	];

	let workoutDays = $state<WorkoutDay[]>([]);
	let error = $state<string | null>(null);

	const messageOf = (cause: unknown) => (cause instanceof Error ? cause.message : String(cause));

	onMount(async () => {
		try {
			workoutDays = await fetchWorkoutRoutine();
		} catch (cause) {
			error = messageOf(cause);
		}
	});

	async function save(workoutDay: WorkoutDay, emoji: string, text: string) {
		const previous = { emoji: workoutDay.emoji, text: workoutDay.text };
		workoutDay.emoji = emoji;
		workoutDay.text = text;
		try {
			await saveWorkoutDay(workoutDay.day, emoji, text);
			error = null;
		} catch (cause) {
			Object.assign(workoutDay, previous);
			error = messageOf(cause);
		}
	}
</script>

<section>
	<h2 class="mb-4 text-2xl font-bold">Current Weekly Workout Routine</h2>
	<ul class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
		{#each workoutDays as workoutDay (workoutDay.day)}
			{@const { title, cardClass } = DAYS.find((candidate) => candidate.day === workoutDay.day)!}
			<li class={['flex flex-col gap-2 rounded-xl p-4', cardClass]}>
				<h3 class="font-semibold">{title}</h3>
				<!-- Un champ texte suffit pour l'emoji : le sélecteur d'emojis du système l'alimente -->
				<input
					value={workoutDay.emoji}
					maxlength="16"
					aria-label={`Emoji du ${title}`}
					onchange={(event) => save(workoutDay, event.currentTarget.value.trim(), workoutDay.text)}
					class="w-10 bg-transparent text-2xl outline-none"
				/>
				<textarea
					value={workoutDay.text}
					maxlength="200"
					rows="3"
					placeholder="Repos"
					aria-label={`Programme du ${title}`}
					onchange={(event) => save(workoutDay, workoutDay.emoji, event.currentTarget.value)}
					class="w-full resize-none bg-transparent outline-none placeholder:text-slate-400"
				></textarea>
			</li>
		{/each}
	</ul>

	{#if error}
		<p role="alert" class="mt-2 text-sm text-red-700">{error}</p>
	{/if}
</section>
