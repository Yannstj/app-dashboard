<script lang="ts">
	import avatar from '#lib/assets/avatar.jpg';
	import BannerSettings from '#lib/image/BannerSettings.svelte';
	import ImageSetting from '#lib/image/ImageSetting.svelte';
	import PageBanner from '#lib/layout/PageBanner.svelte';
	import AppearanceSetting from '#lib/theme/AppearanceSetting.svelte';
</script>

<PageBanner title="Settings" />

<div class="mx-auto flex max-w-3xl flex-col gap-6 px-6 py-10">
	<AppearanceSetting />
	<BannerSettings />
	<ImageSetting
		kind="profile"
		title="Profile photo"
		hint="Shown on the home page. JPEG, PNG, WebP or AVIF, 5 MB at most."
		defaultSrc={avatar}
		previewClass="h-52 w-40"
	/>
</div>
