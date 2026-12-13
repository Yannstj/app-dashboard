<script lang="ts">
	import './layout.css';
	import { page } from '$app/state';
	import favicon from '#lib/assets/favicon.svg';
	import Sidebar from '#lib/components/Sidebar.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<Sidebar currentPath={page.url.pathname} />
<!-- Recrée la page quand l'adresse change, même sur une route dynamique (journal/[id] vers un autre id) -->
{#key page.url.pathname}
	{@render children()}
{/key}
