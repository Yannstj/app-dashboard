<script lang="ts">
	import avatar from '#lib/assets/avatar.jpg';
	import ImageSetting from '#lib/image/ImageSetting.svelte';
	import PageBanner from '#lib/layout/PageBanner.svelte';
	import AppearanceSetting from '#lib/theme/AppearanceSetting.svelte';
</script>

<PageBanner title="Settings" />

<div class="mx-auto flex max-w-3xl flex-col gap-6 px-6 py-10">
	<AppearanceSetting />
	<ImageSetting
		kind="banner"
		title="Banner"
		hint="Shown at the top of every page. JPEG, PNG, WebP or AVIF, 5 MB at most; a wide image works best."
		previewClass="h-32 w-full"
	/>
	<ImageSetting
		kind="banner_dark"
		title="Banner (dark mode)"
		hint="Shown instead of the banner in dark mode. Without it, the banner above is used."
		previewClass="h-32 w-full"
	/>
	<ImageSetting
		kind="profile"
		title="Profile photo"
		hint="Shown on the home page. JPEG, PNG, WebP or AVIF, 5 MB at most."
		defaultSrc={avatar}
		previewClass="h-52 w-40"
	/>
</div>
