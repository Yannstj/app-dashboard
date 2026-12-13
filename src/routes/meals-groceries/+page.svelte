<script lang="ts">
	import GroceryList from '#lib/food/GroceryList.svelte';
	import MealIdeas from '#lib/food/MealIdeas.svelte';
	import PageBanner from '#lib/layout/PageBanner.svelte';
</script>

<PageBanner title="Meals & Groceries" />

<div class="mx-6 mt-8 flex flex-col gap-10">
	<MealIdeas />
	<hr class="border-slate-200" />
	<GroceryList />
</div>
<div class="h-8"></div>
