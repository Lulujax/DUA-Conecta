<script lang="ts">
	import { editorStore } from '$lib/editor/editor.store.svelte';
	import { renderizarFormaSvg } from '$lib/editor/renderForma';
	import type { TipoForma } from '$lib/editor/tipos';
	import { FORMAS } from '../nombresFormas';
	import { panelAbierto } from '../panelAbierto.svelte';

	function dibujarMuestra(tipo: TipoForma): string {
		return renderizarFormaSvg({
			id: 0, type: 'shape', shapeType: tipo, x: 0, y: 0, width: 44, height: tipo === 'ellipse' ? 30 : 40, z: 0,
			stroke: '#8667c8', fill: 'transparent', strokeWidth: 3
		});
	}

	function agregar(tipo: TipoForma) {
		editorStore.addShape(tipo);
		panelAbierto.cerrarEnTelefono();
	}
</script>

<h2>Formas</h2>
<div class="cuadros">
	{#each FORMAS as [tipo, nombre] (tipo)}
		<button onclick={() => agregar(tipo)} title={nombre} aria-label={nombre}>
			<span aria-hidden="true">{@html dibujarMuestra(tipo)}</span>
		</button>
	{/each}
</div>

<style>
	.cuadros {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(60px, 1fr));
		gap: var(--e-1);
		padding-top: var(--e-2);
	}

	button {
		display: grid;
		place-items: center;
		height: 60px;
		padding: 0;
		border: 0;
		border-radius: var(--radio);
		background: transparent;
		cursor: pointer;
	}

	button:hover {
		background: var(--boligrafo-claro);
	}

	span {
		display: grid;
	}
</style>
