<script lang="ts">
	import SignOutIcon from 'phosphor-svelte/lib/SignOutIcon';
	import { auth, authEnabled, signOut } from '#lib/shared/auth.svelte.ts';
	import {
		navigationSections,
		statsEntry,
		type NavigationItem,
		type NavigationSection
	} from '#lib/layout/navigation.ts';

	type Props = { currentPath: string; sections?: NavigationSection[] };

	let { currentPath, sections = navigationSections }: Props = $props();

	let collapsed = $state(true);
	const open = $derived(!collapsed);

	const toggle = () => (collapsed = !collapsed);

	// Cmd+K (Mac) / Ctrl+K toggles the menu, even while typing in a field
	function onkeydown(event: KeyboardEvent) {
		if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
			event.preventDefault();
			toggle();
		}
	}

	const itemClass = 'flex items-center gap-3 rounded-lg px-3 py-2 text-sm';
	const linkClass = (href: string) => [
		itemClass,
		currentPath === href
			? 'bg-slate-100 font-medium text-slate-900'
			: 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
	];
</script>

<svelte:window {onkeydown} />

{#snippet entry(item: NavigationItem)}
	{@const Icon = item.icon}
	{#if item.href}
		<a
			href={item.href}
			aria-current={currentPath === item.href ? 'page' : undefined}
			class={linkClass(item.href)}
		>
			<Icon class="size-5 shrink-0" />
			{item.label}
		</a>
	{:else}
		<span aria-disabled="true" class={[itemClass, 'cursor-default text-slate-600 opacity-40']}>
			<Icon class="size-5 shrink-0" />
			{item.label}
		</span>
	{/if}
{/snippet}

<!-- The menu sits over the page (fixed): it does not shift the page when it opens -->
<aside
	class={[
		'fixed top-0 left-0 z-40 h-screen border-r border-slate-200 bg-white transition-[width] duration-300',
		open ? 'w-60' : 'w-0'
	]}
>
	<button
		type="button"
		onclick={toggle}
		aria-label={collapsed ? 'Open menu' : 'Collapse menu'}
		aria-keyshortcuts="Meta+K Control+K"
		class="absolute top-1/2 right-0 z-10 flex h-12 w-4 translate-x-full -translate-y-1/2 flex-col items-center justify-center gap-1 rounded-r-md border border-l-0 border-slate-200 bg-white shadow-sm hover:bg-slate-50"
	>
		<span class="block h-3 w-0.5 rounded-full bg-slate-300"></span>
		<span class="block h-3 w-0.5 rounded-full bg-slate-300"></span>
	</button>

	<!-- overflow-hidden: the content keeps its width and is revealed with the container, without overflowing during the animation -->
	<div class="h-full overflow-hidden">
		<div class={['flex h-full w-60 flex-col', !open && 'invisible']}>
			<nav aria-label="Main navigation" class="min-h-0 flex-1 overflow-y-auto p-3">
				{#each sections as section (section.title)}
					<section class="mb-2">
						<h2 class="px-3 py-2 text-xs font-bold tracking-widest text-slate-400 uppercase">
							{section.title}
						</h2>
						{#each section.items as item (item.label)}
							{@render entry(item)}
						{/each}
					</section>
				{/each}
			</nav>

			<div class="border-t border-slate-100 p-3">
				{@render entry(statsEntry)}
				{#if authEnabled}
					<p class="truncate px-3 pt-2 pb-1 text-xs text-slate-500">{auth.user?.email}</p>
					<button
						type="button"
						onclick={signOut}
						aria-label="Sign out"
						class="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900"
					>
						<SignOutIcon class="size-5 shrink-0" />
						Sign out
					</button>
				{/if}
			</div>
		</div>
	</div>
</aside>
