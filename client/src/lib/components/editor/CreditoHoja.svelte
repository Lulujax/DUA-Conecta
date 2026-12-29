<script lang="ts">
	import { CREDITO_PICTOGRAMAS, necesitaCredito } from '$lib/editor/creditoPictogramas';
	import { editorStore } from '$lib/editor/editor.store.svelte';
	import type { ElementoEditor } from '$lib/editor/tipos';

	let { elementos = undefined } = $props<{
		elementos?: readonly ElementoEditor[];
	}>();

	const visible = $derived(necesitaCredito(elementos ?? editorStore.elements));
</script>

{#if visible}
	<p class="credito-hoja">{CREDITO_PICTOGRAMAS}</p>
{/if}

<style>
	.credito-hoja {
		position: absolute;
		top: 970px;
		right: 0;
		left: 0;
		z-index: 900;
		margin: 0;
		padding-inline: 16px;
		color: #4a4a4a;
		font-family: Arial, sans-serif;
		font-size: 9px;
		line-height: 1.2;
		text-align: center;
		pointer-events: none;
		user-select: none;
	}
</style>
