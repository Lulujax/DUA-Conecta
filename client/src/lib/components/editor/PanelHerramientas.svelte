<script lang="ts">
	import { onMount } from 'svelte';
	import Type from '@lucide/svelte/icons/type';
	import ImageIcon from '@lucide/svelte/icons/image';
	import Shapes from '@lucide/svelte/icons/shapes';
	import LayoutList from '@lucide/svelte/icons/layout-list';
	import Pencil from '@lucide/svelte/icons/pencil';
	import Layers from '@lucide/svelte/icons/layers';
	import { panelAbierto } from './panelAbierto.svelte';
	import PanelTexto from './paneles/PanelTexto.svelte';
	import PanelImagenes from './paneles/PanelImagenes.svelte';
	import PanelFormas from './paneles/PanelFormas.svelte';
	import PanelBloques from './paneles/PanelBloques.svelte';
	import PanelDibujar from './paneles/PanelDibujar.svelte';
	import PanelCapas from './paneles/PanelCapas.svelte';

	let { alBuscar } = $props<{ alBuscar: () => void }>();

	const PESTANAS = [
		{ id: 'texto', nombre: 'Texto', Icono: Type },
		{ id: 'bloques', nombre: 'Bloques', Icono: LayoutList },
		{ id: 'imagenes', nombre: 'Imágenes', Icono: ImageIcon },
		{ id: 'formas', nombre: 'Formas', Icono: Shapes },
		{ id: 'dibujar', nombre: 'Dibujar', Icono: Pencil },
		{ id: 'capas', nombre: 'Capas', Icono: Layers }
	] as const;

	onMount(() => panelAbierto.iniciar());
</script>

<div class="herramientas">
	<nav aria-label="Herramientas del editor" data-guia="agregar">
		{#each PESTANAS as { id, nombre, Icono } (id)}
			<button aria-expanded={panelAbierto.actual === id} aria-controls="panel-editor" onclick={() => panelAbierto.alternar(id)}>
				<Icono size={22} aria-hidden="true" />
				{nombre}
			</button>
		{/each}
	</nav>
	{#if panelAbierto.actual}
		<section id="panel-editor" class="panel" aria-label={PESTANAS.find(({ id }) => id === panelAbierto.actual)?.nombre}>
			{#if panelAbierto.actual === 'texto'}
				<PanelTexto />
			{:else if panelAbierto.actual === 'imagenes'}
				<PanelImagenes {alBuscar} />
			{:else if panelAbierto.actual === 'formas'}
				<PanelFormas />
			{:else if panelAbierto.actual === 'bloques'}
				<PanelBloques />
			{:else if panelAbierto.actual === 'dibujar'}
				<PanelDibujar />
			{:else}
				<PanelCapas />
			{/if}
		</section>
	{/if}
</div>

<style>
	.herramientas {
		display: flex;
		min-height: 0;
		border-right: 1px solid var(--linea);
		background: var(--hoja);
	}

	nav {
		display: flex;
		flex-direction: column;
		gap: var(--e-1);
		width: 84px;
		padding: var(--e-2) var(--e-1);
		overflow-y: auto;
	}

	nav button {
		display: grid;
		flex-shrink: 0;
		place-items: center;
		align-content: center;
		gap: 2px;
		min-height: 60px;
		padding: 0;
		border: 0;
		border-radius: var(--radio);
		background: transparent;
		font-size: 0.8125rem;
		cursor: pointer;
	}

	nav button:hover,
	nav button[aria-expanded='true'] {
		background: var(--boligrafo-claro);
		color: var(--boligrafo-fuerte);
	}

	nav button[aria-expanded='true'] {
		font-weight: 700;
	}

	.panel {
		width: 228px;
		padding: var(--e-4) var(--e-3);
		overflow-y: auto;
		border-left: 1px solid var(--linea);
	}

	.panel :global(h2) {
		padding-inline: var(--e-2);
		font-size: var(--t-base);
	}

	.panel :global(.ayuda) {
		padding: var(--e-1) var(--e-2) var(--e-3);
		color: var(--tinta-suave);
		font-size: var(--t-menor);
		line-height: 1.4;
	}

	.panel :global(.opcion) {
		display: flex;
		align-items: center;
		gap: var(--e-3);
		width: 100%;
		min-height: 44px;
		padding: var(--e-2);
		border: 0;
		border-radius: var(--radio);
		background: transparent;
		text-align: left;
		line-height: 1.25;
		cursor: pointer;
	}

	.panel :global(.opcion:hover),
	.panel :global(.opcion[aria-pressed='true']) {
		background: var(--boligrafo-claro);
		color: var(--boligrafo-fuerte);
	}

	.panel :global(.opcion svg) {
		flex-shrink: 0;
	}

	@media (max-width: 900px) {
		.herramientas {
			flex-direction: column-reverse;
			border-top: 1px solid var(--linea);
			border-right: 0;
		}

		nav {
			flex-direction: row;
			gap: 0;
			width: 100%;
			padding: var(--e-1);
			padding-bottom: max(var(--e-1), env(safe-area-inset-bottom));
			overflow: visible;
		}

		nav button {
			flex: 1 1 0;
			min-width: 0;
			min-height: 54px;
			font-size: 0.75rem;
		}

		.panel {
			width: 100%;
			max-height: 42dvh;
			overscroll-behavior: contain;
			padding-block: var(--e-3);
			border-bottom: 1px solid var(--linea);
			border-left: 0;
		}
	}
</style>
