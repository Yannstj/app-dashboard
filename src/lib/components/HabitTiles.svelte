<script lang="ts">
	import alarms from '#lib/assets/habit-tile-alarms.jpg';
	import coffee from '#lib/assets/habit-tile-coffee.jpg';
	import reading from '#lib/assets/habit-tile-reading.jpg';
	import run from '#lib/assets/habit-tile-run.jpg';

	const photos = [coffee, reading, alarms, run];
	const tile = 'aspect-[4/3] w-full rounded object-cover';
	const textTile = `${tile} flex items-center justify-center p-6 text-center`;
</script>

<div class="grid grid-cols-2 gap-6 md:grid-cols-3 xl:grid-cols-6">
	<div class={`${textTile} -rotate-0 bg-[#d6dce6] text-lg font-extrabold text-[#3a3a3a] uppercase`}>
		A productive day is ahead
	</div>
	<img src={photos[0]} alt="" class={tile} />
	<img src={photos[1]} alt="" class={tile} />
	<div class={`${textTile} bg-[#d9d68a] text-lg tracking-wide text-[#f3f1c6]`}>LESS IS MORE</div>
	<img src={photos[2]} alt="" class={tile} />
	<img src={photos[3]} alt="" class={tile} />
</div>
