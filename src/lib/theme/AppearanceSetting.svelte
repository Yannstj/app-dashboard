<script lang="ts">
	import { RadioGroup } from 'bits-ui';
	import { setTheme, theme, type ThemePreference } from '#lib/theme/theme.svelte.ts';

	const options: { value: ThemePreference; label: string }[] = [
		{ value: 'white', label: 'White' },
		{ value: 'sand', label: 'Sand' },
		{ value: 'dark', label: 'Dark' },
		{ value: 'system', label: 'System' }
	];
</script>

<section class="rounded-lg border border-slate-200 p-5">
	<h2 id="appearance-title" class="text-lg font-bold">Appearance</h2>
	<p class="mt-1 text-sm text-slate-500">
		System follows the setting of your device. The choice is kept in this browser.
	</p>

	<RadioGroup.Root
		value={theme.preference}
		onValueChange={(value) => setTheme(value as ThemePreference)}
		aria-labelledby="appearance-title"
		class="mt-4 flex gap-2"
	>
		{#each options as option (option.value)}
			<RadioGroup.Item
				value={option.value}
				class="rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50 data-[state=checked]:border-emerald-600 data-[state=checked]:bg-emerald-50 data-[state=checked]:text-emerald-800"
			>
				{option.label}
			</RadioGroup.Item>
		{/each}
	</RadioGroup.Root>
</section>
