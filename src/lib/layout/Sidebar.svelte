<script lang="ts">
	import { tick } from 'svelte';
	import { goto } from '$app/navigation';
	import SignOutIcon from 'phosphor-svelte/lib/SignOutIcon';
	import { auth, authEnabled, signOut } from '#lib/shared/auth.svelte.ts';
	import {
		navigationSections,
		settingsEntry,
		statsEntry,
		type NavigationItem,
		type NavigationSection
	} from '#lib/layout/navigation.ts';

	type Props = { currentPath: string; sections?: NavigationSection[] };

	let { currentPath, sections = navigationSections }: Props = $props();

	let collapsed = $state(true);
	const open = $derived(!collapsed);
	let sidebar: HTMLElement;

	let returnFocus: HTMLElement | null = null;

	const links = () => [...sidebar.querySelectorAll<HTMLAnchorElement>('a[href]')];

	async function show() {
		returnFocus = document.activeElement as HTMLElement | null;
		collapsed = false;
		// Wait for the menu to become visible: a hidden element cannot take the focus
		await tick();
		(links().find((link) => link.getAttribute('aria-current') === 'page') ?? links()[0])?.focus();
	}

	// Closing without choosing a page gives the focus back to where it was
	function dismiss() {
		collapsed = true;
		returnFocus?.focus();
		returnFocus = null;
	}

	const toggle = () => (open ? dismiss() : show());
	const close = () => (collapsed = true);

	// Cmd+K (Mac) / Ctrl+K toggles the menu, even while typing in a field
	function onkeydown(event: KeyboardEvent) {
		if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
			event.preventDefault();
			toggle();
		} else if (event.key === 'Escape' && open) {
			dismiss();
		} else if (isHomeShortcut(event)) {
			event.preventDefault();
			close();
			goto('/');
		} else if (open && sidebar.contains(document.activeElement)) {
			moveFocus(event);
		}
	}

	// "h" alone goes home, but never while typing, with a dialog open, or with a modifier held
	function isHomeShortcut(event: KeyboardEvent) {
		const typing =
			event.target instanceof Element &&
			event.target.closest('input, textarea, select, [contenteditable], [role="textbox"]');
		return (
			event.key.toLowerCase() === 'h' &&
			!event.metaKey &&
			!event.ctrlKey &&
			!event.altKey &&
			!event.shiftKey &&
			!event.repeat &&
			!event.defaultPrevented &&
			!typing &&
			!document.querySelector('[role="dialog"]') &&
			currentPath !== '/'
		);
	}

	// Arrows only act while the focus is inside the menu: the page keeps its own keys
	function moveFocus(event: KeyboardEvent) {
		const items = links();
		const current = items.indexOf(document.activeElement as HTMLAnchorElement);
		const target = {
			ArrowDown: (current + 1) % items.length,
			ArrowUp: (current - 1 + items.length) % items.length,
			Home: 0,
			End: items.length - 1
		}[event.key];
		if (target === undefined) return;
		event.preventDefault();
		items[target].focus();
	}

	function onpointerdown(event: PointerEvent) {
		if (open && !sidebar.contains(event.target as Node)) close();
	}

	const itemClass = 'flex items-center gap-3 rounded-lg px-3 py-2 text-sm';
	const linkClass = (href: string) => [
		itemClass,
		currentPath === href
			? 'bg-slate-100 font-medium text-slate-900'
			: 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
	];
</script>

<svelte:window {onkeydown} {onpointerdown} />

{#snippet entry(item: NavigationItem)}
	{@const Icon = item.icon}
	{#if item.href}
		<a
			href={item.href}
			aria-current={currentPath === item.href ? 'page' : undefined}
			onclick={close}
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
	bind:this={sidebar}
	class={[
		'fixed top-0 left-0 z-40 h-screen border-r border-slate-200 bg-surface transition-[width] duration-300',
		open ? 'w-60' : 'w-0'
	]}
>
	<button
		type="button"
		onclick={toggle}
		aria-label={collapsed ? 'Open menu' : 'Collapse menu'}
		aria-keyshortcuts="Meta+K Control+K"
		class="absolute top-1/2 right-0 z-10 flex h-12 w-4 translate-x-full -translate-y-1/2 flex-col items-center justify-center gap-1 rounded-r-md border border-l-0 border-slate-300 bg-surface shadow-sm hover:bg-slate-100"
	>
		<span class="block h-3 w-0.5 rounded-full bg-slate-400"></span>
		<span class="block h-3 w-0.5 rounded-full bg-slate-400"></span>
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
				<div class="flex items-center gap-1">
					<div class="min-w-0 flex-1">{@render entry(statsEntry)}</div>
					<!-- Rarely visited: an icon is enough -->
					<a
						href={settingsEntry.href}
						aria-label={settingsEntry.label}
						title={settingsEntry.label}
						aria-current={currentPath === settingsEntry.href ? 'page' : undefined}
						onclick={close}
						class={[
							'rounded-lg p-2',
							currentPath === settingsEntry.href
								? 'bg-slate-100 text-slate-900'
								: 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
						]}
					>
						<settingsEntry.icon class="size-5" />
					</a>
				</div>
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
