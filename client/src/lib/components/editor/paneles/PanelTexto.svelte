<script lang="ts">
	import { editorStore } from '$lib/editor/editor.store.svelte';
	import { panelAbierto } from '../panelAbierto.svelte';

	const TEXTOS = [
		{ nombre: 'Título', clase: 'titulo', opciones: { content: '<b>Escribe el título</b>', fontSize: 36, width: 620, height: 50, x: 40, y: 80, textAlign: 'center' } },
		{ nombre: 'Subtítulo', clase: 'subtitulo', opciones: { content: '<b>Escribe el subtítulo</b>', fontSize: 22, width: 620, height: 34, x: 40, y: 134, textAlign: 'center' } },
		{ nombre: 'Instrucción', clase: '', opciones: { content: '<b>Instrucción:</b> escribe aquí qué debe hacer el niño.', fontSize: 16, width: 620, height: 28, x: 40, y: 172 } },
		{ nombre: 'Texto normal', clase: '', opciones: { content: 'Nuevo texto', fontSize: 16, width: 200, height: 30, x: 50, y: 220 } }
	] as const;

	function agregar(opciones: (typeof TEXTOS)[number]['opciones']) {
		editorStore.addText({ ...opciones });
		panelAbierto.cerrarEnTelefono();
	}
</script>

<h2>Texto</h2>
<p class="ayuda">Toca dos veces un texto de la hoja para escribir.</p>
{#each TEXTOS as { nombre, clase, opciones } (nombre)}
	<button class="opcion" onclick={() => agregar(opciones)}><span class={clase}>{nombre}</span></button>
{/each}

<style>
	.titulo {
		font-family: var(--letra-titulo);
		font-size: 1.625rem;
		font-weight: 700;
	}

	.subtitulo {
		font-family: var(--letra-titulo);
		font-size: 1.25rem;
		font-weight: 700;
	}
</style>
