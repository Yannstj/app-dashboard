<script lang="ts">
	import banner from '#lib/assets/banner.jpg';

	let { title }: { title: string } = $props();
</script>

<header class="relative h-[min(380px,45vw)] w-full overflow-hidden">
	<img src={banner} alt="" class="size-full object-cover object-[center_80%]" />
	<h1 class="absolute inset-0 flex items-center px-10 text-4xl font-bold text-white drop-shadow-lg">
		{title}
	</h1>
</header>
