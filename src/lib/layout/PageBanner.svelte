<script lang="ts">
	import HouseIcon from 'phosphor-svelte/lib/HouseIcon';
	import { page } from '$app/state';
	import banner from '#lib/assets/banner.jpg';

	let { title }: { title: string } = $props();
</script>

<header class="relative h-[min(260px,30vw)] w-full overflow-hidden">
	<img src={banner} alt="" class="size-full object-cover object-[center_80%]" />
	<!-- Discreet: a translucent icon, only off the home page -->
	{#if page.url.pathname !== '/'}
		<a
			href="/"
			aria-label="Home"
			title="Home"
			class="absolute top-4 left-10 z-10 rounded-full bg-white/15 p-2 text-white/80 backdrop-blur-sm transition-colors hover:bg-white/30 hover:text-white"
		>
			<HouseIcon class="size-5" />
		</a>
	{/if}
	<h1 class="absolute inset-0 flex items-center px-10 text-3xl font-bold text-white drop-shadow-lg">
		{title}
	</h1>
</header>
