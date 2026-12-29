<script lang="ts">
	import './layout.css';
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import favicon from '#lib/assets/favicon.svg';
	import { auth, init, signIn } from '#lib/shared/auth.svelte.ts';
	import { loadImages } from '#lib/image/images.svelte.ts';
	import Sidebar from '#lib/layout/Sidebar.svelte';
	import { initTheme } from '#lib/theme/theme.svelte.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	onMount(init);
	onMount(initTheme);

	// A failure keeps the default banner and photo
	$effect(() => {
		if (auth.status === 'authenticated') loadImages().catch(() => {});
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

{#if auth.status === 'authenticated'}
	<Sidebar currentPath={page.url.pathname} />
	<!-- The outer element clips the full-bleed banner (100vw) without cutting it to the column -->
	<div class="overflow-x-clip">
		<div class="mx-auto max-w-360">
			<!-- Recreates the page when the URL changes, even on a dynamic route (journal/[id] to another id) -->
			{#key page.url.pathname}
				{@render children()}
			{/key}
		</div>
	</div>
{:else if auth.status === 'anonymous'}
	<main class="flex h-screen flex-col items-center justify-center gap-3 text-slate-500">
		<p>Sign-in failed.</p>
		<button type="button" onclick={signIn} class="rounded-lg border border-slate-200 px-4 py-2">
			Try again
		</button>
	</main>
{:else}
	<main class="flex h-screen items-center justify-center text-slate-500">
		<p>Signing in…</p>
	</main>
{/if}
