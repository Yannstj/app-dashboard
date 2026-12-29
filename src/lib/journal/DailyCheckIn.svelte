<script lang="ts">
	import { onMount } from 'svelte';
	import ChatCircleIcon from 'phosphor-svelte/lib/ChatCircleIcon';
	import FireIcon from 'phosphor-svelte/lib/FireIcon';
	import { createAutosave } from '#lib/shared/autosave.svelte.ts';
	import { fetchCheckIn, saveCheckIn } from '#lib/journal/api.ts';
	import avatar from '#lib/assets/avatar.jpg';
	import { customImage } from '#lib/image/images.svelte.ts';
	import { todayIso } from '#lib/shared/dates.ts';
	import type { DailyCheckInData } from '#lib/journal/types.ts';
	import RoutineChecklist from '#lib/habit/RoutineChecklist.svelte';

	const today = todayIso();
	const mealRows = [
		['breakfast', 'Breakfast'],
		['lunch', 'Lunch'],
		['dinner', 'Dinner'],
		['snacks', 'Snacks']
	] as const;

	let checkIn = $state<DailyCheckInData | null>(null);
	let loadFailed = $state(false);

	const autosave = createAutosave(
		() => (checkIn ? JSON.stringify(checkIn) : null),
		() => saveCheckIn(today, checkIn!)
	);

	onMount(async () => {
		try {
			checkIn = await fetchCheckIn(today);
			autosave.markLoaded();
		} catch {
			loadFailed = true;
		}
	});

	const fieldClass = 'w-full resize-none bg-transparent text-sm outline-none';
</script>

<section class="mx-6 mt-6 overflow-hidden rounded-lg border border-slate-200">
	<div class="flex items-center justify-between border-b border-slate-200 bg-slate-100 px-4 py-3">
		<h2 class="text-lg font-bold">Daily Check-In</h2>
		<span aria-live="polite" class="text-xs text-slate-400">
			{#if loadFailed}<span class="text-red-700">Loading failed</span>
			{:else if !checkIn}Loading…
			{:else}{autosave.label}
			{/if}
		</span>
	</div>

	<div class="flex flex-wrap items-start gap-8 p-5">
		<img
			src={customImage('profile') ?? avatar}
			alt=""
			class="h-52 w-40 shrink-0 rounded object-cover object-top"
		/>

		{#if checkIn}
			<div class="flex min-w-52 flex-col gap-4">
				<label class="block">
					<span class="mb-2 block font-semibold">Daily Gratitude</span>
					<span class="flex items-start gap-2 rounded-lg border border-slate-300 px-3 py-2">
						<FireIcon class="mt-0.5 size-4 shrink-0 text-orange-500" />
						<textarea
							bind:value={checkIn.gratitude}
							onblur={autosave.save}
							placeholder="Write something..."
							rows="2"
							class={fieldClass}></textarea>
					</span>
				</label>
				<label class="block">
					<span class="mb-2 block font-semibold">Daily Affirmation</span>
					<span class="flex items-start gap-2 rounded-lg border border-slate-300 px-3 py-2">
						<ChatCircleIcon class="mt-0.5 size-4 shrink-0 text-slate-400" />
						<textarea
							bind:value={checkIn.affirmation}
							onblur={autosave.save}
							placeholder="Write something..."
							rows="2"
							class={fieldClass}></textarea>
					</span>
				</label>
			</div>
		{/if}

		<RoutineChecklist title="Morning Routine Checklist" category="morning" />
		<RoutineChecklist title="Evening Routine Checklist" category="evening" />

		{#if checkIn}
			<div class="min-w-52 flex-1">
				<h3 class="mb-2 text-center font-semibold">Meals</h3>
				<table class="w-full overflow-hidden rounded border border-slate-200 text-sm">
					<tbody>
						{#each mealRows as [field, label] (field)}
							<tr class="border-b border-slate-200 last:border-0">
								<th
									scope="row"
									class="w-24 border-r border-slate-200 px-3 py-2 text-left font-medium"
								>
									{label}
								</th>
								<td class="px-3 py-1">
									<input
										bind:value={checkIn[field]}
										onblur={autosave.save}
										aria-label={label}
										class={fieldClass}
									/>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/if}
	</div>
</section>
