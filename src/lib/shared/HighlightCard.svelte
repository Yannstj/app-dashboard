<script lang="ts" generics="T extends EmojiNote">
	import XIcon from 'phosphor-svelte/lib/XIcon';
	import type { EmojiNote } from '#lib/shared/types.ts';

	type Props = {
		highlight: T;
		onchange: (highlight: T, emoji: string, text: string) => void;
		onremove: (highlight: T) => void;
		maxTextLength?: number;
	};

	let { highlight, onchange, onremove, maxTextLength = 500 }: Props = $props();
</script>

<div
	class="group flex items-center gap-3 rounded-xl border border-slate-200 bg-surface px-4 py-4 shadow-sm"
>
	<!-- A text field is enough for the emoji: the system emoji picker fills it -->
	<input
		value={highlight.emoji}
		maxlength="16"
		aria-label="Emoji"
		onchange={(event) => onchange(highlight, event.currentTarget.value.trim(), highlight.text)}
		class="w-9 bg-transparent text-center text-xl outline-none"
	/>
	<input
		value={highlight.text}
		maxlength={maxTextLength}
		placeholder="Write something..."
		aria-label="Highlight text"
		onchange={(event) => onchange(highlight, highlight.emoji, event.currentTarget.value)}
		class="w-full bg-transparent outline-none placeholder:text-slate-300"
	/>
	<button
		type="button"
		onclick={() => onremove(highlight)}
		aria-label="Delete highlight"
		class="rounded p-1 text-slate-400 opacity-0 group-hover:opacity-100 hover:bg-red-50 hover:text-red-600 focus-visible:opacity-100"
	>
		<XIcon class="size-4" />
	</button>
</div>
