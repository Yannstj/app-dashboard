<script lang="ts">
	import GroceryList from '#lib/components/GroceryList.svelte';
	import MealPlan from '#lib/components/MealPlan.svelte';
	import PageBanner from '#lib/components/PageBanner.svelte';
</script>

<PageBanner title="Meals & Groceries" />

<div class="mx-6 mt-8 flex flex-col gap-10">
	<MealPlan />
	<hr class="border-slate-200" />
	<GroceryList />
</div>
<div class="h-8"></div>
