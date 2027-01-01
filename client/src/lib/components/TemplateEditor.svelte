<script lang="ts">
	import { onMount } from 'svelte';
	import { beforeNavigate, goto, replaceState } from '$app/navigation';
	import { editorStore } from '$lib/editor/editor.store.svelte';
	import { resolverAtajo } from '$lib/editor/atajos';
	import {
		borrarBorrador,
		claveBorrador,
		guardarBorrador,
		leerBorrador,
		type Borrador
	} from '$lib/editor/borrador';
	import { ID_HOJA_EN_BLANCO } from '$lib/editor/cargarActividad';
	import { aplicarFacilLectura } from '$lib/editor/facilLectura';
	import {
		crearGuardadoAutomatico,
		type EstadoGuardado,
		type GuardadoAutomatico
	} from '$lib/editor/guardadoAutomatico';
	import { herramienta } from '$lib/editor/herramienta.svelte';
	import { conAltoReal } from '$lib/editor/medidas';
	import { crearMedidorTexto } from '$lib/editor/medirTexto';
	import { guiaVista, marcarGuiaVista } from '$lib/editor/pasosGuia';
	import { ALTO_HOJA, ANCHO_HOJA } from '$lib/editor/tipos';
	import { vista } from '$lib/editor/vista.svelte';
	import { toast } from '$lib/stores/toast.svelte';
	import { AccionesActividad } from './editor/accionesActividad.svelte';
	import BarraSuperior from './editor/BarraSuperior.svelte';
	import BarraOpciones from './editor/BarraOpciones.svelte';
	import GuiaInicio from './editor/GuiaInicio.svelte';
	import HojaEditor from './editor/HojaEditor.svelte';
	import ModalAyuda from './editor/ModalAyuda.svelte';
	import ModalBorrador from './editor/ModalBorrador.svelte';
	import PanelHerramientas from './editor/PanelHerramientas.svelte';
	import { panelAbierto } from './editor/panelAbierto.svelte';
	import InputModal from './ui/InputModal.svelte';
	import ImageSearchModal from './ui/ImageSearchModal.svelte';

	const ESPERA_GUARDADO_MS = 4000;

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
	let estadoGuardado = $state<EstadoGuardado>('al-dia');
	let borradorPendiente = $state<Borrador | null>(null);
	let guiaAbierta = $state(false);
	let ayudaAbierta = $state(false);
	let saliendo = $state(false);

	let autoGuardado: GuardadoAutomatico | null = null;
	let avisoSinConexionMostrado = false;
	let avisoSinEspacioMostrado = false;
	let ultimaFirma = '';
	let observandoCambios = false;

	function obtenerAlmacen(): Storage | null {
		if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
			return null;
		}
		return window.localStorage;
	}

	function obtenerClaveBorrador(idActividad: number | null): string {
		const plantillaNormalizada = plantillaId === ID_HOJA_EN_BLANCO ? null : plantillaId;
		return claveBorrador(plantillaNormalizada, idActividad);
	}

	function guardarBorradorLocal(): boolean {
		const almacen = obtenerAlmacen();
		if (!almacen) return false;
		const clave = obtenerClaveBorrador(editorStore.currentActivityId);
		const resultado = guardarBorrador(almacen, clave, {
			nombre: editorStore.activityName,
			elementos: editorStore.elements
		});
		if (resultado === 'sin-espacio') {
			if (!avisoSinEspacioMostrado) {
				avisoSinEspacioMostrado = true;
				toast.info('No queda espacio en este navegador para el borrador. Guarda tu actividad a mano.');
			}
			return false;
		}
		avisoSinEspacioMostrado = false;
		return true;
	}

	function limpiarBorradoresDeActividad(): void {
		const almacen = obtenerAlmacen();
		if (!almacen) return;
		borrarBorrador(almacen, obtenerClaveBorrador(null));
		if (editorStore.currentActivityId !== null) {
			borrarBorrador(almacen, obtenerClaveBorrador(editorStore.currentActivityId));
		}
	}

	function mostrarGuiaSiCorresponde(): void {
		const almacen = obtenerAlmacen();
		if (!guiaVista(almacen)) {
			guiaAbierta = true;
		}
	}

	function cerrarGuia(): void {
		marcarGuiaVista(obtenerAlmacen());
		guiaAbierta = false;
	}

	function repetirGuia(): void {
		ayudaAbierta = false;
		guiaAbierta = true;
	}

	function seguirBorrador(): void {
		const borrador = borradorPendiente;
		borradorPendiente = null;
		if (borrador) {
			editorStore.replaceElements(borrador.elementos);
			editorStore.updateActivityName(borrador.nombre);
		}
		mostrarGuiaSiCorresponde();
	}

	function empezarDeNuevo(): void {
		const almacen = obtenerAlmacen();
		if (almacen) {
			borrarBorrador(almacen, obtenerClaveBorrador(actividadId));
		}
		borradorPendiente = null;
		mostrarGuiaSiCorresponde();
	}

	function cerrarModalBorrador(): void {
		borradorPendiente = null;
		mostrarGuiaSiCorresponde();
	}

	async function ejecutarGuardadoConMiniatura(silencioso: boolean): Promise<boolean> {
		const guardada = await acciones.guardar(plantillaId, hoja, { silencioso });
		if (guardada) {
			limpiarBorradoresDeActividad();
			avisoSinConexionMostrado = false;
			estadoGuardado = 'al-dia';
			ultimaFirma = `${editorStore.activityName}\0${editorStore.tomarInstantanea()}`;
			return true;
		}
		if (editorStore.currentActivityId !== null) {
			guardarBorradorLocal();
			estadoGuardado = 'sin-conexion';
		}
		return false;
	}

	function guardar(): void {
		if (editorStore.currentActivityId !== null) {
			void ejecutarGuardadoConMiniatura(false);
		} else {
			pidiendoNombre = true;
		}
	}

	async function guardarConNombre(nombreNuevo: string): Promise<void> {
		pidiendoNombre = false;
		editorStore.updateActivityName(nombreNuevo);
		const guardada = await ejecutarGuardadoConMiniatura(false);
		if (guardada && editorStore.currentActivityId !== null) {
			replaceState(`/editor/${plantillaId}?activityId=${editorStore.currentActivityId}`, {});
		}
	}

	async function salir(): Promise<void> {
		if (saliendo) return;
		if (editorStore.currentActivityId === null) {
			await goto('/dashboard/plantillas');
			return;
		}
		saliendo = true;
		try {
			const guardada = await ejecutarGuardadoConMiniatura(true);
			if (guardada) {
				await goto('/dashboard/plantillas');
				return;
			}
			if (editorStore.hasUnsavedChanges) {
				await goto('/dashboard/plantillas');
				return;
			}
			if (confirm('Tienes cambios sin guardar. ¿Quieres salir y perderlos?')) {
				await goto('/dashboard/plantillas');
			}
		} finally {
			saliendo = false;
		}
	}

	function hacerFacilDeLeer(): void {
		if (editorStore.elements.length === 0) {
			toast.info('No hay textos en la hoja para ajustar.');
			return;
		}
		const medidor = crearMedidorTexto();
		try {
			const elementosMedidos = editorStore.elements.map(conAltoReal);
			const resultado = aplicarFacilLectura(elementosMedidos, medidor.medir);
			if (resultado.cambiados === 0 && resultado.porRevisar > 0) {
				toast.info('Los textos pequeños que quedan no caben más grandes en su espacio. Ensancha su caja y vuelve a intentarlo.');
				return;
			}
			if (resultado.cambiados === 0) {
				toast.info('Esta hoja ya es fácil de leer. No hizo falta cambiar nada.');
				return;
			}
			editorStore.replaceElements(resultado.elementos);
			if (resultado.porRevisar > 0) {
				const aviso =
					resultado.porRevisar === 1
						? 'Conviene revisar 1 texto que quedó pequeño, muy justo o encima de otro.'
						: `Conviene revisar ${resultado.porRevisar} textos que quedaron pequeños, muy justos o encima de otros.`;
				toast.info(`Hoja ajustada para leer mejor. ${aviso}`);
			} else {
				toast.success('Hoja ajustada para leer mejor. Puedes deshacerlo con Ctrl+Z.');
			}
		} finally {
			medidor.limpiar();
		}
	}

	function hayVentanaAbierta(): boolean {
		return pidiendoNombre || buscandoImagen || borradorPendiente !== null || guiaAbierta || ayudaAbierta;
	}

	function atenderTecla(evento: KeyboardEvent): void {
		if (hayVentanaAbierta()) return;
		const destino = evento.target as HTMLElement | null;
		if (destino?.closest?.('[role="menu"]')) return;
		const accion = resolverAtajo(evento)?.accion;
		if (accion === 'guardar') {
			evento.preventDefault();
			if (!acciones.guardando) guardar();
			return;
		}
		if (accion === 'soltar') herramienta.elegir('seleccionar');
		editorStore.runShortcut(evento);
	}

	function atenderPegado(evento: ClipboardEvent): void {
		const destino = evento.target as HTMLElement | null;
		if (hayVentanaAbierta() || destino?.closest?.('input, textarea, [contenteditable="true"]')) return;
		evento.preventDefault();
		const imagen = [...(evento.clipboardData?.files ?? [])].find(({ type }) => type.startsWith('image/'));
		if (imagen) editorStore.addImage(imagen, ANCHO_HOJA / 2, ALTO_HOJA / 3);
		else editorStore.paste();
	}

	function atenderReconectar(): void {
		if (editorStore.currentActivityId !== null) {
			void autoGuardado?.reintentar();
		}
	}

	function atenderCierrePestana(): void {
		if (editorStore.hasUnsavedChanges && borradorPendiente === null) {
			guardarBorradorLocal();
		}
	}

	$effect(() => {
		const firma = `${editorStore.activityName}\0${editorStore.tomarInstantanea()}`;
		if (!observandoCambios) {
			ultimaFirma = firma;
			return;
		}
		if (firma === ultimaFirma) {
			return;
		}
		ultimaFirma = firma;
		if (!editorStore.hasUnsavedChanges || borradorPendiente !== null) {
			return;
		}
		autoGuardado?.avisarCambio();
	});

	beforeNavigate(({ cancel, type }) => {
		if (!editorStore.hasUnsavedChanges) return;
		const quedarse = type === 'leave' || !confirm('Tienes cambios sin guardar. ¿Quieres salir y perderlos?');
		if (quedarse) cancel();
	});

	onMount(() => {
		editorStore.init(elementos, actividadId, nombre);
		herramienta.elegir('seleccionar');
		vista.ajustar();

		if (plantillaId === ID_HOJA_EN_BLANCO && actividadId === null) {
			panelAbierto.actual = 'bloques';
		}

		autoGuardado = crearGuardadoAutomatico({
			esperaMs: ESPERA_GUARDADO_MS,
			guardar: async () => {
				if (editorStore.currentActivityId === null) {
					guardarBorradorLocal();
					return true;
				}
				const guardada = await acciones.guardarSilencioso(plantillaId);
				if (guardada) {
					avisoSinConexionMostrado = false;
					limpiarBorradoresDeActividad();
					return true;
				}
				guardarBorradorLocal();
				if (!avisoSinConexionMostrado) {
					avisoSinConexionMostrado = true;
					toast.info('Sin conexión: guardamos un borrador en esta computadora y volveremos a intentarlo.');
				}
				return false;
			},
			alCambiarEstado: (nuevoEstado) => {
				if (
					nuevoEstado === 'guardando' &&
					(editorStore.currentActivityId === null || !editorStore.hasUnsavedChanges)
				) {
					return;
				}
				estadoGuardado = nuevoEstado;
			}
		});

		ultimaFirma = `${editorStore.activityName}\0${editorStore.tomarInstantanea()}`;
		observandoCambios = true;

		const almacen = obtenerAlmacen();
		const borradorGuardado = almacen ? leerBorrador(almacen, obtenerClaveBorrador(actividadId)) : null;
		if (borradorGuardado) {
			borradorPendiente = borradorGuardado;
		} else {
			mostrarGuiaSiCorresponde();
		}

		document.addEventListener('keydown', atenderTecla);
		document.addEventListener('paste', atenderPegado);
		window.addEventListener('online', atenderReconectar);
		window.addEventListener('pagehide', atenderCierrePestana);
		return () => {
			observandoCambios = false;
			autoGuardado?.detener();
			autoGuardado = null;
			document.removeEventListener('keydown', atenderTecla);
			document.removeEventListener('paste', atenderPegado);
			window.removeEventListener('online', atenderReconectar);
			window.removeEventListener('pagehide', atenderCierrePestana);
		};
	});
</script>

<div class="editor">
	<BarraSuperior
		guardando={acciones.guardando}
		descargando={acciones.descargando}
		{estadoGuardado}
		alGuardar={guardar}
		alDescargar={() => acciones.descargar(editorStore.activityName, hoja)}
		alSalir={salir}
		alFacilLectura={hacerFacilDeLeer}
		alAbrirAyuda={() => (ayudaAbierta = true)}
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
<ModalBorrador
	abierta={borradorPendiente !== null}
	alSeguir={seguirBorrador}
	alEmpezarDeNuevo={empezarDeNuevo}
	alCerrar={cerrarModalBorrador}
/>
<ModalAyuda
	abierta={ayudaAbierta}
	alCerrar={() => (ayudaAbierta = false)}
	alRepetirGuia={repetirGuia}
/>
<GuiaInicio abierta={guiaAbierta} alCerrar={cerrarGuia} />

<style>
	.editor {
		display: flex;
		flex-direction: column;
		height: 100vh;
		height: 100dvh;
		overflow: hidden;
		padding-right: env(safe-area-inset-right);
		padding-left: env(safe-area-inset-left);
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
