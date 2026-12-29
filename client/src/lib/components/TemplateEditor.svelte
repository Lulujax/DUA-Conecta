<script lang="ts">
	import { onMount } from 'svelte';
	import { beforeNavigate, replaceState } from '$app/navigation';
	import { editorStore } from '$lib/editor/editor.store.svelte';
	import { resolverAtajo } from '$lib/editor/atajos';
	import { ALTO_HOJA, ANCHO_HOJA } from '$lib/editor/tipos';
	import { herramienta } from '$lib/editor/herramienta.svelte';
	import { vista } from '$lib/editor/vista.svelte';
	import { AccionesActividad } from './editor/accionesActividad.svelte';
	import BarraSuperior from './editor/BarraSuperior.svelte';
	import BarraOpciones from './editor/BarraOpciones.svelte';
	import PanelHerramientas from './editor/PanelHerramientas.svelte';
	import HojaEditor from './editor/HojaEditor.svelte';
	import InputModal from './ui/InputModal.svelte';
	import ImageSearchModal from './ui/ImageSearchModal.svelte';

	let { plantillaId, elementos, nombre, actividadId = null } = $props<{
		plantillaId: string;
		elementos: unknown;
		nombre: string;
		actividadId?: number | null;
	}>();

	const acciones = new AccionesActividad();
	let hoja = $state<HTMLDivElement | null>(null);
	let pidiendoNombre = $state(false);
	let buscandoImagen = $state(false);

	function guardar() {
		if (editorStore.currentActivityId) acciones.guardar(plantillaId, hoja);
		else pidiendoNombre = true;
	}

	async function guardarConNombre(nombreNuevo: string) {
		pidiendoNombre = false;
		editorStore.updateActivityName(nombreNuevo);
		const guardada = await acciones.guardar(plantillaId, hoja);
		if (guardada && editorStore.currentActivityId) {
			replaceState(`/editor/${plantillaId}?activityId=${editorStore.currentActivityId}`, {});
		}
	}

	function atenderTecla(evento: KeyboardEvent) {
		if (pidiendoNombre || buscandoImagen) return;
		const accion = resolverAtajo(evento)?.accion;
		if (accion === 'guardar') {
			evento.preventDefault();
			if (!acciones.guardando) guardar();
			return;
		}
		if (accion === 'soltar') herramienta.elegir('seleccionar');
		editorStore.runShortcut(evento);
	}

	function atenderPegado(evento: ClipboardEvent) {
		const destino = evento.target as HTMLElement | null;
		if (pidiendoNombre || buscandoImagen || destino?.closest?.('input, textarea, [contenteditable="true"]')) return;
		evento.preventDefault();
		const imagen = [...(evento.clipboardData?.files ?? [])].find(({ type }) => type.startsWith('image/'));
		if (imagen) editorStore.addImage(imagen, ANCHO_HOJA / 2, ALTO_HOJA / 3);
		else editorStore.paste();
	}

	beforeNavigate(({ cancel, type }) => {
		if (!editorStore.hasUnsavedChanges) return;
		const quedarse = type === 'leave' || !confirm('Tienes cambios sin guardar. ¿Quieres salir y perderlos?');
		if (quedarse) cancel();
	});

	onMount(() => {
		editorStore.init(elementos, actividadId, nombre);
		herramienta.elegir('seleccionar');
		vista.ajustar();
		document.addEventListener('keydown', atenderTecla);
		document.addEventListener('paste', atenderPegado);
		return () => {
			document.removeEventListener('keydown', atenderTecla);
			document.removeEventListener('paste', atenderPegado);
		};
	});
</script>

<div class="editor">
	<BarraSuperior
		guardando={acciones.guardando}
		descargando={acciones.descargando}
		alGuardar={guardar}
		alDescargar={() => acciones.descargar(editorStore.activityName, hoja)}
	/>
	<BarraOpciones />
	<div class="trabajo">
		<PanelHerramientas alBuscar={() => (buscandoImagen = true)} />
		<HojaEditor bind:hoja />
	</div>
</div>

<InputModal
	isOpen={pidiendoNombre}
	title="Ponle nombre a tu actividad"
	placeholder="Ej.: Emociones, 2.º grado"
	defaultValue={editorStore.activityName}
	confirmLabel="Guardar actividad"
	onConfirm={guardarConNombre}
	onCancel={() => (pidiendoNombre = false)}
/>
<ImageSearchModal
	isOpen={buscandoImagen}
	onSelect={(url: string) => editorStore.addImageFromUrl(url)}
	onClose={() => (buscandoImagen = false)}
/>

<style>
	.editor {
		display: flex;
		flex-direction: column;
		height: 100dvh;
		overflow: hidden;
	}

	.trabajo {
		display: flex;
		flex: 1;
		min-height: 0;
	}

	@media (max-width: 900px) {
		.trabajo {
			flex-direction: column-reverse;
		}
	}
</style>
