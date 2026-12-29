<script lang="ts">
	import Lock from '@lucide/svelte/icons/lock';
	import LockOpen from '@lucide/svelte/icons/lock-open';
	import { enOrdenVisual } from '$lib/editor/capas';
	import { editorStore } from '$lib/editor/editor.store.svelte';
	import type { ElementoEditor } from '$lib/editor/tipos';
	import { NOMBRES_FORMAS } from '../nombresFormas';

	const capas = $derived(enOrdenVisual(editorStore.elements));

	function nombrar(elemento: ElementoEditor): string {
		if (elemento.type === 'image') return 'Imagen';
		if (elemento.type === 'drawing') return 'Dibujo';
		if (elemento.type === 'shape') return NOMBRES_FORMAS[elemento.shapeType ?? 'rectangle'];
		const texto = new DOMParser().parseFromString(elemento.content ?? '', 'text/html').body.textContent?.trim();
		return texto || 'Texto vacío';
	}
</script>

<h2>Capas</h2>
{#if capas.length === 0}
	<p class="ayuda">La hoja está vacía. Lo que agregues aparecerá aquí.</p>
{:else}
	<p class="ayuda">Lo de arriba tapa a lo de abajo.</p>
	<ul>
		{#each capas as elemento (elemento.id)}
			{@const nombre = nombrar(elemento)}
			<li>
				<button
					class="opcion"
					aria-pressed={editorStore.selectedIds.includes(elemento.id)}
					onclick={(evento) => editorStore.selectElement(elemento.id, evento.ctrlKey || evento.shiftKey)}
				>
					<span>{nombre}</span>
				</button>
				<button
					class="boton-icono"
					onclick={() => editorStore.setLocked([elemento.id], !elemento.locked)}
					title={elemento.locked ? 'Desbloquear' : 'Bloquear'}
					aria-label="{elemento.locked ? 'Desbloquear' : 'Bloquear'}: {nombre}"
				>
					{#if elemento.locked}<Lock size={18} aria-hidden="true" />{:else}<LockOpen size={18} aria-hidden="true" />{/if}
				</button>
			</li>
		{/each}
	</ul>
{/if}

<style>
	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: flex;
		align-items: center;
	}

	.opcion {
		flex: 1;
		min-width: 0;
	}

	span {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.boton-icono {
		flex-shrink: 0;
	}
</style>
