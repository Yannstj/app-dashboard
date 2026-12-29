<script lang="ts">
	import ImageSetting from '#lib/image/ImageSetting.svelte';
	import type { ImageKind } from '#lib/image/types.ts';
	import { theme, type Theme } from '#lib/theme/theme.svelte.ts';

	const kinds: Record<Theme, ImageKind> = {
		white: 'banner',
		sand: 'banner_sand',
		dark: 'banner_dark'
	};

	const kind = $derived(kinds[theme.current]);
	const hint = $derived(
		(kind === 'banner'
			? 'Shown at the top of every page. JPEG, PNG, WebP or AVIF, 5 MB at most; a wide image works best.'
			: 'Without it, the white theme banner is used.') +
			' Each theme has its own banner: change the theme above to set the others.'
	);
</script>

<!-- Recreated when the theme changes: each banner starts with a clean state -->
{#key kind}
	<ImageSetting {kind} title="Banner ({theme.current} theme)" {hint} previewClass="h-32 w-full" />
{/key}
