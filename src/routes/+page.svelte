<script lang="ts">
	import DailyCheckIn from '#lib/components/DailyCheckIn.svelte';
	import MonthlyOverview from '#lib/components/MonthlyOverview.svelte';
	import PageBanner from '#lib/components/PageBanner.svelte';
</script>

<PageBanner title="Daily Dashboard" />
<DailyCheckIn />
<MonthlyOverview />
<div class="h-8"></div>
