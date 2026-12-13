<script lang="ts">
	import DailyCheckIn from '#lib/journal/DailyCheckIn.svelte';
	import MonthlyOverview from '#lib/planner/MonthlyOverview.svelte';
	import PageBanner from '#lib/layout/PageBanner.svelte';
	import TodaySummary from '#lib/home/TodaySummary.svelte';
</script>

<PageBanner title="Daily Dashboard" />
<TodaySummary />
<DailyCheckIn />
<MonthlyOverview />
<div class="h-8"></div>
