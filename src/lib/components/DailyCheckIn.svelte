<script lang="ts">
	import { onMount } from 'svelte';
	import ChatCircleIcon from 'phosphor-svelte/lib/ChatCircleIcon';
	import FireIcon from 'phosphor-svelte/lib/FireIcon';
	import { fetchCheckIn, saveCheckIn } from '#lib/api.ts';
	import avatar from '#lib/assets/avatar.jpg';
	import { todayIso } from '#lib/dates.ts';
	import type { DailyCheckIn } from '#lib/types.ts';
	import RoutineChecklist from './RoutineChecklist.svelte';

	const SAVE_DELAY_MS = 1000;
	const today = todayIso();
	const mealRows = [
		['breakfast', 'Breakfast'],
		['lunch', 'Lunch'],
		['dinner', 'Dinner'],
		['snacks', 'Snacks']
	] as const;

	let checkIn = $state<DailyCheckIn | null>(null);
	let status = $state<'loading' | 'idle' | 'saving' | 'saved' | 'error'>('loading');
	// Dernier contenu envoyé : évite de sauvegarder deux fois la même chose
	let savedSnapshot = '';

	onMount(async () => {
		try {
			checkIn = await fetchCheckIn(today);
			savedSnapshot = JSON.stringify(checkIn);
			status = 'idle';
		} catch {
			status = 'error';
		}
	});

	async function save() {
		const snapshot = JSON.stringify(checkIn);
		if (!checkIn || snapshot === savedSnapshot) return;

		const previous = savedSnapshot;
		savedSnapshot = snapshot;
		status = 'saving';
		try {
			await saveCheckIn(today, checkIn);
			status = 'saved';
		} catch {
			savedSnapshot = previous;
			status = 'error';
		}
	}

	// Lire tout le contenu relance l'effet à chaque frappe : on ne sauvegarde qu'après un temps de pause
	$effect(() => {
		JSON.stringify(checkIn);
		const timer = setTimeout(save, SAVE_DELAY_MS);
		return () => clearTimeout(timer);
	});

	const fieldClass = 'w-full resize-none bg-transparent text-sm outline-none';
</script>

<section class="mx-6 mt-6 overflow-hidden rounded-lg border border-slate-200">
	<div class="flex items-center justify-between border-b border-slate-200 bg-slate-100 px-4 py-3">
		<h2 class="text-lg font-bold">Daily Check-In</h2>
		<span aria-live="polite" class="text-xs text-slate-400">
			{#if status === 'loading'}Chargement…
			{:else if status === 'saving'}Sauvegarde…
			{:else if status === 'saved'}<span class="text-emerald-600">✓ Sauvegardé</span>
			{:else if status === 'error'}<span class="text-red-700">Erreur de sauvegarde</span>
			{/if}
		</span>
	</div>

	<div class="flex flex-wrap items-start gap-8 p-5">
		<img src={avatar} alt="" class="h-52 w-40 shrink-0 rounded object-cover object-top" />

		{#if checkIn}
			<div class="flex min-w-52 flex-col gap-4">
				<label class="block">
					<span class="mb-2 block font-semibold">Daily Gratitude</span>
					<span class="flex items-start gap-2 rounded-lg border border-slate-300 px-3 py-2">
						<FireIcon class="mt-0.5 size-4 shrink-0 text-orange-500" />
						<textarea
							bind:value={checkIn.gratitude}
							onblur={save}
							placeholder="Écrivez quelque chose..."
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
							onblur={save}
							placeholder="Écrivez quelque chose..."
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
										onblur={save}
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
