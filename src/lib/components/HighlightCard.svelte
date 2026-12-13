<script lang="ts">
	import XIcon from 'phosphor-svelte/lib/XIcon';
	import type { PlannerHighlight } from '#lib/types.ts';

	type Props = {
		highlight: PlannerHighlight;
		onchange: (highlight: PlannerHighlight, emoji: string, text: string) => void;
		onremove: (highlight: PlannerHighlight) => void;
	};

	let { highlight, onchange, onremove }: Props = $props();
</script>

<div
	class="group flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-4 shadow-sm"
>
	<!-- Un champ texte suffit pour l'emoji : le sélecteur d'emojis du système l'alimente -->
	<input
		value={highlight.emoji}
		maxlength="16"
		aria-label="Emoji"
		onchange={(event) => onchange(highlight, event.currentTarget.value.trim(), highlight.text)}
		class="w-9 bg-transparent text-center text-xl outline-none"
	/>
	<input
		value={highlight.text}
		maxlength="500"
		placeholder="Écrivez quelque chose..."
		aria-label="Texte du temps fort"
		onchange={(event) => onchange(highlight, highlight.emoji, event.currentTarget.value)}
		class="w-full bg-transparent outline-none placeholder:text-slate-300"
	/>
	<button
		type="button"
		onclick={() => onremove(highlight)}
		aria-label="Supprimer le temps fort"
		class="rounded p-1 text-slate-400 opacity-0 group-hover:opacity-100 hover:bg-red-50 hover:text-red-600 focus-visible:opacity-100"
	>
		<XIcon class="size-4" />
	</button>
</div>
