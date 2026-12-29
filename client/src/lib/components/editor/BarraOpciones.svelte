<script lang="ts">
	import { editorStore } from '$lib/editor/editor.store.svelte';
	import OpcionesGenerales from './OpcionesGenerales.svelte';
	import OpcionesTexto from './OpcionesTexto.svelte';
	import OpcionesForma from './OpcionesForma.svelte';
	import OpcionesDibujo from './OpcionesDibujo.svelte';
	import { herramienta } from '$lib/editor/herramienta.svelte';

	const cantidad = $derived(editorStore.selectedIds.length);
	const tipo = $derived(editorStore.selectedElement?.type);
</script>

<div class="barra" role="toolbar" aria-label="Opciones del elemento">
	{#if herramienta.estaDibujando}
		<OpcionesDibujo />
	{:else if cantidad === 0}
		<p>Toca un elemento de la hoja para cambiarlo.</p>
	{:else}
		<OpcionesGenerales />
		{#if editorStore.isLocked}
			<p>Está bloqueado: no se mueve ni se borra.</p>
		{:else if cantidad > 1}
			<p>{cantidad} elementos seleccionados</p>
		{:else if tipo === 'text'}
			<OpcionesTexto />
		{:else if tipo === 'shape' || tipo === 'drawing'}
			<OpcionesForma />
		{/if}
	{/if}
</div>

<style>
	.barra {
		display: flex;
		align-items: center;
		min-height: 60px;
		padding: var(--e-1) var(--e-3);
		overflow-x: auto;
		border-bottom: 1px solid var(--linea);
		background: var(--hoja);
		scrollbar-width: thin;
	}

	p {
		padding-inline: var(--e-3);
		color: var(--tinta-suave);
		white-space: nowrap;
	}

	.barra :global(.grupo) {
		display: flex;
		flex-shrink: 0;
		align-items: center;
		gap: 2px;
		padding-inline: var(--e-2);
		border-left: 1px solid var(--linea);
	}

	.barra :global(.grupo:first-child) {
		border-left: 0;
	}

	.barra :global(.control) {
		height: 40px;
		padding: 0 var(--e-2);
		border: 1px solid var(--tinta-suave);
		border-radius: var(--radio);
		background: var(--hoja);
	}

	.barra :global(.letra) {
		width: 9.5rem;
	}

	.barra :global(.numero) {
		width: 4rem;
		text-align: center;
	}

	.barra :global(.color) {
		display: inline-flex;
		align-items: center;
		gap: var(--e-2);
		min-height: 44px;
		padding-inline: var(--e-2);
		font-size: var(--t-menor);
		white-space: nowrap;
	}

	.barra :global(input[type='color']) {
		width: 36px;
		height: 36px;
		padding: 2px;
		border: 1px solid var(--tinta-suave);
		border-radius: var(--radio);
		background: var(--hoja);
		cursor: pointer;
	}

	.barra :global(input[type='range']) {
		width: 9rem;
		accent-color: var(--boligrafo);
	}

	.barra :global(.valor) {
		min-width: 3rem;
	}

	.barra :global(.texto) {
		min-height: 44px;
		padding-inline: var(--e-3);
		border: 0;
		border-radius: var(--radio);
		background: transparent;
		white-space: nowrap;
		cursor: pointer;
	}

	.barra :global(.texto:hover:not(:disabled)) {
		background: var(--boligrafo-claro);
	}

	.barra :global(.texto:disabled) {
		color: var(--tinta-suave);
		cursor: default;
	}

	@media (min-width: 901px) and (pointer: fine) {
		.barra :global(.boton-icono) {
			width: 36px;
			height: 36px;
		}

		.barra :global(.color) {
			gap: var(--e-1);
			padding-inline: var(--e-1);
		}

		.barra :global(.numero) {
			width: 3.25rem;
		}
	}

	@media (min-width: 901px) and (max-width: 1120px), (min-width: 901px) and (max-width: 1450px) and (pointer: coarse) {
		.barra {
			flex-wrap: wrap;
			align-content: center;
			min-height: 104px;
		}
	}

	@media (max-width: 900px) {
		.barra {
			padding-inline: 0;
			scrollbar-width: none;
		}
	}
</style>
