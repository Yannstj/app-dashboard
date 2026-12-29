<script lang="ts">
	import { page } from '$app/state';
	import home from '#lib/assets/home.svg';
	import homeDark from '#lib/assets/home-dark.svg';
	import { customImage } from '#lib/image/images.svelte.ts';
	import wordmark from '#lib/assets/wordmark.svg';
	import wordmarkDark from '#lib/assets/wordmark-dark.svg';
	import { theme } from '#lib/theme/theme.svelte.ts';

	let { title }: { title: string } = $props();

	// In dark mode: the dark banner of the user, else their banner, else the brand one
	const customBanner = $derived(
		(theme.dark && customImage('banner_dark')) || customImage('banner')
	);
	// An image of the user is shown as is: only the brand banner has a dark version
	const darkBrand = $derived(theme.dark && !customBanner);

	// Pills of the brand banner (width in px, color), repeated to fill any screen width
	const pills = [
		{ width: 200, color: '#f7b6c8' },
		{ width: 120, color: '#fcd0a8' },
		{ width: 240, color: '#fbe8a0' },
		{ width: 104, color: '#b8e6cf' },
		{ width: 180, color: '#b3d9f5' },
		{ width: 160, color: '#d2c0f2' }
	];
	const strip = Array.from({ length: 4 }, () => pills).flat();
</script>

{#snippet heading(backdrop: boolean)}
	<div
		class={[
			'flex items-center gap-3',
			backdrop && 'rounded-xl bg-white/75 px-3 py-1 backdrop-blur-sm'
		]}
	>
		{#if page.url.pathname !== '/'}
			<a
				href="/"
				aria-label="Home"
				title="Home (H)"
				aria-keyshortcuts="H"
				class={[
					'rounded-full p-1 transition-colors',
					darkBrand ? 'hover:bg-white/10' : 'hover:bg-[#2e2a3b]/10'
				]}
			>
				<img src={darkBrand ? homeDark : home} alt="" class="size-9" />
			</a>
		{/if}
		<h1 class={['text-3xl font-bold', darkBrand ? 'text-[#f3eefa]' : 'text-[#2e2a3b]']}>{title}</h1>
	</div>
{/snippet}

<!-- Full-bleed out of the centered page column -->
<header
	class={[
		'ml-[calc(50%-50vw)] w-screen overflow-hidden',
		darkBrand ? 'bg-[#0b1220]' : 'bg-[#fbf8fd]'
	]}
	aria-label={title}
>
	{#if customBanner}
		<!-- The image of the user replaces the whole brand banner -->
		<div class="relative h-56">
			<img src={customBanner} alt="" class="size-full object-cover" />
			<div class="absolute inset-0 mx-auto flex max-w-360 items-end justify-end px-10 pb-4">
				{@render heading(true)}
			</div>
		</div>
	{:else}
		<div class="-ml-15 flex gap-4" aria-hidden="true">
			{#each strip as pill, index (index)}
				<div
					class="h-26 shrink-0 rounded-full"
					style:width="{pill.width}px"
					style:background-color={pill.color}
				></div>
			{/each}
		</div>
		<div class="mx-auto flex max-w-360 items-center justify-between gap-6 px-10 py-4">
			<img
				src={darkBrand ? wordmarkDark : wordmark}
				alt="colored_sekai"
				class="h-26 max-w-[60%] object-contain object-left"
			/>
			{@render heading(false)}
		</div>
	{/if}
</header>
