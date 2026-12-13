<script lang="ts">
	import DailyCheckIn from '#lib/components/DailyCheckIn.svelte';
	import MonthlyOverview from '#lib/components/MonthlyOverview.svelte';
	import PageBanner from '#lib/components/PageBanner.svelte';
	import TodaySummary from '#lib/components/TodaySummary.svelte';
</script>

<PageBanner title="Daily Dashboard" />
<TodaySummary />
<DailyCheckIn />
<MonthlyOverview />
<div class="h-8"></div>
