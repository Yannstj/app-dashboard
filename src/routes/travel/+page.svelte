<script lang="ts">
	import { createRunner } from '#lib/shared/errors.svelte.ts';
	import { onMount } from 'svelte';
	import { createTrip, deleteTrip, fetchTrips, updateTrip } from '#lib/travel/api.ts';
	import BucketList from '#lib/travel/BucketList.svelte';
	import ConfirmDeleteDialog from '#lib/shared/ConfirmDeleteDialog.svelte';
	import PackingList from '#lib/travel/PackingList.svelte';
	import PageBanner from '#lib/layout/PageBanner.svelte';
	import TripDialog from '#lib/travel/TripDialog.svelte';
	import TripGallery from '#lib/travel/TripGallery.svelte';
	import { todayIso } from '#lib/shared/dates.ts';
	import type { Trip, TripDraft } from '#lib/travel/types.ts';

	let trips = $state<Trip[]>([]);
	// editing = null: dialog closed; editing.trip = null: creation
	let editing = $state<{ trip: Trip | null } | null>(null);
	let tripToDelete = $state<Trip | null>(null);

	// A trip is a "recap" once its end date has passed (local day)
	const today = todayIso();
	const upcomingTrips = $derived(trips.filter((trip) => trip.endDate >= today));
	const recapTrips = $derived(trips.filter((trip) => trip.endDate < today));

	const runner = createRunner();
	const run = runner.run;

	// A new dialog must not open with the error of a previous operation
	$effect(() => {
		if (editing) runner.error = null;
	});

	onMount(() =>
		run(async () => {
			trips = await fetchTrips();
		})
	);

	async function save(draft: TripDraft) {
		const current = editing;
		await run(async () => {
			if (current?.trip) await updateTrip(current.trip.id, draft);
			else await createTrip(draft);
			trips = await fetchTrips();
			editing = null;
		});
	}

	async function remove(trip: Trip) {
		await run(async () => {
			await deleteTrip(trip.id);
			trips = trips.filter((candidate) => candidate.id !== trip.id);
		});
	}
</script>

<PageBanner title="Travel Plans" />

<div class="mx-6 mt-8 grid gap-10 lg:grid-cols-[1fr_2fr]">
	<div class="flex flex-col gap-8">
		<div
			class="flex aspect-[4/3] items-center justify-center rounded bg-[#efe6d2] p-6 text-center font-serif text-2xl text-[#4a6b3a] uppercase"
		>
			Dream until it's your reality
		</div>
		<BucketList />
	</div>

	<div class="flex flex-col gap-10">
		<TripGallery
			title="Upcoming Trips"
			trips={upcomingTrips}
			onadd={() => (editing = { trip: null })}
			onselect={(trip) => (editing = { trip })}
		/>
		<TripGallery
			title="Trip Recaps"
			trips={recapTrips}
			onadd={() => (editing = { trip: null })}
			onselect={(trip) => (editing = { trip })}
		/>
	</div>
</div>

{#if runner.error}
	<p role="alert" class="mx-6 mt-4 text-sm text-red-700">{runner.error}</p>
{/if}

<div class="mx-6 mt-10">
	<PackingList />
</div>
<div class="h-8"></div>

{#if editing}
	<TripDialog
		trip={editing.trip}
		onsave={save}
		ondelete={() => {
			tripToDelete = editing?.trip ?? null;
			editing = null;
		}}
		onclose={() => (editing = null)}
		error={runner.error}
	/>
{/if}

<ConfirmDeleteDialog
	bind:open={() => tripToDelete !== null, () => (tripToDelete = null)}
	title={`Delete “${tripToDelete?.title ?? ''}”?`}
	description="This trip will be permanently deleted."
	onconfirm={() => tripToDelete && remove(tripToDelete)}
/>
