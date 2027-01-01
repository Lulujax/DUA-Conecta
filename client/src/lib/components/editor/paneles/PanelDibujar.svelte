<script lang="ts">
	import MousePointer2 from '@lucide/svelte/icons/mouse-pointer-2';
	import Pencil from '@lucide/svelte/icons/pencil';
	import Highlighter from '@lucide/svelte/icons/highlighter';
	import Eraser from '@lucide/svelte/icons/eraser';
	import { editorStore } from '$lib/editor/editor.store.svelte';
	import { herramienta, type ModoHerramienta } from '$lib/editor/herramienta.svelte';
	import { panelAbierto } from '../panelAbierto.svelte';

	const MODOS = [
		{ modo: 'seleccionar', nombre: 'Seleccionar', Icono: MousePointer2 },
		{ modo: 'lapiz', nombre: 'Lápiz', Icono: Pencil },
		{ modo: 'marcador', nombre: 'Marcador', Icono: Highlighter },
		{ modo: 'borrador', nombre: 'Borrador de trazos', Icono: Eraser }
	] as const;

	function elegir(modo: ModoHerramienta) {
		editorStore.deselect();
		herramienta.elegir(modo);
		panelAbierto.cerrarEnTelefono();
	}
</script>

<h2>Dibujar</h2>
<p class="ayuda">Elige el color y el grosor arriba de la hoja.<span class="solo-teclado"> Con Shift haces una línea recta.</span></p>
{#each MODOS as { modo, nombre, Icono } (modo)}
	<button class="opcion" aria-pressed={herramienta.modo === modo} onclick={() => elegir(modo)}>
		<Icono size={20} aria-hidden="true" />{nombre}
	</button>
{/each}
