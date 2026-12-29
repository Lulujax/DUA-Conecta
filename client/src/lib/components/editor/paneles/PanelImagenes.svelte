<script lang="ts">
	import Search from '@lucide/svelte/icons/search';
	import Upload from '@lucide/svelte/icons/upload';
	import { editorStore } from '$lib/editor/editor.store.svelte';
	import { panelAbierto } from '../panelAbierto.svelte';

	let { alBuscar } = $props<{ alBuscar: () => void }>();
	let selectorArchivo: HTMLInputElement;

	function subirImagen(evento: Event & { currentTarget: HTMLInputElement }) {
		const archivo = evento.currentTarget.files?.[0];
		if (archivo) editorStore.addImage(archivo);
		evento.currentTarget.value = '';
		panelAbierto.cerrarEnTelefono();
	}
</script>

<h2>Imágenes</h2>
<p class="ayuda">También puedes arrastrar una foto a la hoja o pegarla con Ctrl+V.</p>
<button class="opcion" onclick={alBuscar}><Search size={20} aria-hidden="true" />Buscar imagen</button>
<button class="opcion" onclick={() => selectorArchivo.click()}><Upload size={20} aria-hidden="true" />Subir imagen</button>
<input bind:this={selectorArchivo} type="file" accept="image/*" onchange={subirImagen} hidden aria-label="Subir imagen" />
