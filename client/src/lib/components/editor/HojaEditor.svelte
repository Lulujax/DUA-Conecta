<script lang="ts">
	import Draggable from '$lib/editor/Draggable.svelte';
	import { editorStore } from '$lib/editor/editor.store.svelte';
	import type { Caja, Punto } from '$lib/editor/geometria';
	import { herramienta } from '$lib/editor/herramienta.svelte';
	import { opcionesMenu, type AccionMenu, type OpcionMenu } from '$lib/editor/opcionesMenu';
	import { vista } from '$lib/editor/vista.svelte';
	import CapaInteraccion from './CapaInteraccion.svelte';
	import CreditoHoja from './CreditoHoja.svelte';
	import ControlZoom from './ControlZoom.svelte';
	import MenuContextual from './MenuContextual.svelte';
	import { panelAbierto } from './panelAbierto.svelte';
	import { ALTO_HOJA, ANCHO_HOJA } from '$lib/editor/tipos';

	const ESCALA_MAXIMA = 1.2;
	const MARGEN_LATERAL = 48;
	const MARGEN_TELEFONO = 24;
	const ESPERA_TOQUE_LARGO_MS = 500;
	const UMBRAL_MOVIMIENTO_TOQUE_PX = 8;
	const VENTANA_BLOQUEO_CONTEXTO_MS = 450;
	const ESPERA_CLIC_AL_SOLTAR_MS = 100;

	let { hoja = $bindable(null) } = $props<{ hoja: HTMLDivElement | null }>();

	let anchoArea = $state(0);
	const margen = $derived(anchoArea < 700 ? MARGEN_TELEFONO : MARGEN_LATERAL);
	const escala = $derived(vista.escala);
	let area: HTMLDivElement;
	let zona = $state<Caja | null>(null);
	let menuAbierto = $state(false);
	let menuX = $state(0);
	let menuY = $state(0);
	let opcionesContexto = $state<OpcionMenu[]>([]);
	let ultimoToqueLargoMs = 0;
	let limpiarToqueActivo: (() => void) | null = null;

	$effect(() => {
		vista.escalaAjustada = anchoArea > 0 ? Math.min(ESCALA_MAXIMA, (anchoArea - margen) / ANCHO_HOJA) : 1;
	});

	$effect(() => {
		area.addEventListener('wheel', acercarConRueda, { passive: false });
		area.addEventListener('pointerdown', iniciarToqueLargo, true);
		area.addEventListener('contextmenu', manejarMenuContextual);
		return () => {
			area.removeEventListener('wheel', acercarConRueda);
			area.removeEventListener('pointerdown', iniciarToqueLargo, true);
			area.removeEventListener('contextmenu', manejarMenuContextual);
			limpiarToqueActivo?.();
		};
	});

	$effect(() => {
		if (editorStore.ultimoAgregado === null) return;
		hoja?.querySelector(`[data-element-id="${editorStore.ultimoAgregado}"]`)?.scrollIntoView({ block: 'nearest' });
	});

	function acercarConRueda(evento: WheelEvent) {
		if (!evento.ctrlKey) return;
		evento.preventDefault();
		vista.cambiar(evento.deltaY < 0 ? 'acercar' : 'alejar');
	}

	function aPuntoDeHoja(evento: PointerEvent): Punto {
		if (!hoja) throw new Error('La hoja todavía no está lista.');
		const limites = hoja.getBoundingClientRect();
		return { x: (evento.clientX - limites.left) / escala, y: (evento.clientY - limites.top) / escala };
	}

	function soltarSiEsFondo(evento: PointerEvent) {
		if (!(evento.target as HTMLElement).hasAttribute('data-fondo')) return;
		if (evento.pointerType === 'mouse' && evento.button !== 0) return;
		editorStore.deselect();
		if (evento.pointerType !== 'touch' && evento.button === 0 && !estaEnBarraDesplazamiento(evento)) marcarZona(evento);
	}

	function estaEnBarraDesplazamiento(evento: PointerEvent): boolean {
		const limites = area.getBoundingClientRect();
		return evento.clientX - limites.left > area.clientWidth || evento.clientY - limites.top > area.clientHeight;
	}

	function marcarZona(evento: PointerEvent) {
		const inicio = aPuntoDeHoja(evento);
		const alMover = (movimiento: PointerEvent) => {
			const actual = aPuntoDeHoja(movimiento);
			zona = {
				x: Math.min(inicio.x, actual.x),
				y: Math.min(inicio.y, actual.y),
				width: Math.abs(actual.x - inicio.x),
				height: Math.abs(actual.y - inicio.y)
			};
			editorStore.selectInZone(zona);
		};
		const alTerminar = () => {
			zona = null;
			window.removeEventListener('pointermove', alMover);
			window.removeEventListener('pointerup', alTerminar);
			window.removeEventListener('pointercancel', alTerminar);
		};
		window.addEventListener('pointermove', alMover);
		window.addEventListener('pointerup', alTerminar);
		window.addEventListener('pointercancel', alTerminar);
	}

	function alternarSeleccion(id: number, evento: MouseEvent | KeyboardEvent | TouchEvent) {
		editorStore.selectElement(id, evento.ctrlKey || evento.metaKey || evento.shiftKey);
	}

	function recibirArchivo(evento: DragEvent) {
		evento.preventDefault();
		const archivo = evento.dataTransfer?.files?.[0];
		if (!archivo || !hoja) return;
		const limites = hoja.getBoundingClientRect();
		editorStore.addImage(archivo, (evento.clientX - limites.left) / escala, (evento.clientY - limites.top) / escala);
	}

	function estaEnTextoEnEdicion(objetivo: EventTarget | null): boolean {
		if (!(objetivo instanceof HTMLElement)) {
			return false;
		}
		return Boolean(objetivo.closest('[contenteditable="true"], input, textarea'));
	}

	function obtenerIdElemento(objetivo: EventTarget | null): number | null {
		if (!(objetivo instanceof HTMLElement)) {
			return null;
		}
		const nodo = objetivo.closest<HTMLElement>('[data-element-id]');
		if (!nodo?.dataset.elementId) {
			return null;
		}
		const id = Number(nodo.dataset.elementId);
		if (!Number.isFinite(id)) {
			return null;
		}
		return editorStore.elements.some((elemento) => elemento.id === id) ? id : null;
	}

	function prepararYAbrirMenu(clienteX: number, clienteY: number, objetivo: EventTarget | null): boolean {
		if (estaEnTextoEnEdicion(objetivo)) {
			return false;
		}
		const idElemento = obtenerIdElemento(objetivo);
		const sobreElemento = idElemento !== null;
		if (sobreElemento && !editorStore.selectedIds.includes(idElemento)) {
			editorStore.selectElement(idElemento, false);
		}
		const opciones = opcionesMenu({
			seleccionados: editorStore.selectedIds.length,
			bloqueado: editorStore.isLocked,
			agrupado: editorStore.isGrouped,
			hayCopiado: editorStore.hasClipboard,
			sobreElemento
		});
		if (opciones.length === 0) {
			return false;
		}
		menuX = clienteX;
		menuY = clienteY;
		opcionesContexto = opciones;
		menuAbierto = true;
		return true;
	}

	function manejarMenuContextual(evento: MouseEvent): void {
		if (estaEnTextoEnEdicion(evento.target)) {
			return;
		}
		if (Date.now() - ultimoToqueLargoMs < VENTANA_BLOQUEO_CONTEXTO_MS) {
			evento.preventDefault();
			return;
		}
		const abierto = prepararYAbrirMenu(evento.clientX, evento.clientY, evento.target);
		if (abierto) {
			evento.preventDefault();
		}
	}

	function ignorarClicAlSoltar(idPuntero: number): void {
		const ignorar = (evento: MouseEvent) => {
			evento.preventDefault();
			evento.stopPropagation();
		};
		const alSoltar = (fin: PointerEvent) => {
			if (fin.pointerId !== idPuntero) return;
			window.removeEventListener('pointerup', alSoltar, true);
			window.removeEventListener('pointercancel', alSoltar, true);
			setTimeout(() => window.removeEventListener('click', ignorar, true), ESPERA_CLIC_AL_SOLTAR_MS);
		};
		window.addEventListener('click', ignorar, true);
		window.addEventListener('pointerup', alSoltar, true);
		window.addEventListener('pointercancel', alSoltar, true);
	}

	function iniciarToqueLargo(evento: PointerEvent): void {
		if (evento.pointerType !== 'touch' || !evento.isPrimary) {
			return;
		}
		if (herramienta.estaDibujando || estaEnTextoEnEdicion(evento.target)) {
			return;
		}
		const objetivo = evento.target;
		if (objetivo instanceof HTMLElement && objetivo.closest('[data-manejador]')) {
			return;
		}
		limpiarToqueActivo?.();

		const idPuntero = evento.pointerId;
		const inicioX = evento.clientX;
		const inicioY = evento.clientY;

		const cancelar = () => {
			clearTimeout(temporizador);
			window.removeEventListener('pointermove', alMover, true);
			window.removeEventListener('pointerup', alTerminar, true);
			window.removeEventListener('pointercancel', alTerminar, true);
			if (limpiarToqueActivo === cancelar) {
				limpiarToqueActivo = null;
			}
		};

		const alMover = (movimiento: PointerEvent) => {
			if (movimiento.pointerId !== idPuntero) return;
			const distancia = Math.hypot(movimiento.clientX - inicioX, movimiento.clientY - inicioY);
			if (distancia > UMBRAL_MOVIMIENTO_TOQUE_PX) {
				cancelar();
			}
		};

		const alTerminar = (fin: PointerEvent) => {
			if (fin.pointerId !== idPuntero) return;
			cancelar();
		};

		const temporizador = setTimeout(() => {
			cancelar();
			ultimoToqueLargoMs = Date.now();
			if (typeof PointerEvent === 'function') {
				window.dispatchEvent(new PointerEvent('pointercancel', { pointerId: idPuntero }));
			}
			ignorarClicAlSoltar(idPuntero);
			prepararYAbrirMenu(inicioX, inicioY, objetivo);
		}, ESPERA_TOQUE_LARGO_MS);

		limpiarToqueActivo = cancelar;
		window.addEventListener('pointermove', alMover, true);
		window.addEventListener('pointerup', alTerminar, true);
		window.addEventListener('pointercancel', alTerminar, true);
	}

	function ejecutarAccionMenu(accion: AccionMenu): void {
		switch (accion) {
			case 'copiar':
				editorStore.copySelected();
				break;
			case 'cortar':
				editorStore.copySelected();
				editorStore.deleteSelected();
				break;
			case 'pegar':
				editorStore.paste();
				break;
			case 'duplicar':
				editorStore.duplicateSelectedElement();
				break;
			case 'frente':
				editorStore.reorder('frente');
				break;
			case 'fondo':
				editorStore.reorder('fondo');
				break;
			case 'agrupar':
				editorStore.group();
				break;
			case 'desagrupar':
				editorStore.ungroup();
				break;
			case 'bloquear':
				editorStore.setLocked(editorStore.selectedIds, true);
				break;
			case 'desbloquear':
				editorStore.setLocked(editorStore.selectedIds, false);
				break;
			case 'borrar':
				editorStore.deleteSelected();
				break;
			case 'seleccionar-todo':
				editorStore.selectAll();
				break;
		}
	}
</script>

<div class="marco" class:con-panel={panelAbierto.actual !== null}>
	<div
		bind:this={area}
		class="area"
		data-fondo
		bind:clientWidth={anchoArea}
		onpointerdown={soltarSiEsFondo}
		ondragover={(evento) => evento.preventDefault()}
		ondrop={recibirArchivo}
		role="region"
		aria-label="Hoja de la actividad"
	>
		<div class="medida" style:width="{ANCHO_HOJA * escala}px" style:height="{ALTO_HOJA * escala}px">
			<div class="escala" style:transform="scale({escala})">
				<div
					bind:this={hoja}
					class="canvas-container"
					data-fondo
					data-guia="hoja"
					style:width="{ANCHO_HOJA}px"
					style:height="{ALTO_HOJA}px"
				>
					{#each editorStore.elements as elemento (elemento.id)}
						<Draggable
							element={elemento}
							zoomScale={escala}
							isSelected={editorStore.selectedIds.includes(elemento.id)}
							onSelect={alternarSeleccion}
							conManejadores={editorStore.selectedIds.length === 1}
						/>
					{/each}
					<CreditoHoja />
				</div>
				<CapaInteraccion {zona} {aPuntoDeHoja} />
			</div>
			{#if editorStore.elements.length === 0}
				<div class="ayuda-vacia" aria-live="polite">
					<div class="ayuda-vacia-caja">
						<p class="ayuda-vacia-titulo">Tu hoja está vacía</p>
						<p class="ayuda-vacia-texto">
							Elige un bloque, un texto o una imagen en el panel para empezar.
						</p>
					</div>
				</div>
			{/if}
		</div>
	</div>
	<ControlZoom />
	<MenuContextual
		abierto={menuAbierto}
		x={menuX}
		y={menuY}
		opciones={opcionesContexto}
		alElegir={ejecutarAccionMenu}
		alCerrar={() => (menuAbierto = false)}
	/>
</div>

<style>
	.marco {
		position: relative;
		flex: 1;
		min-width: 0;
		min-height: 0;
	}

	.area {
		height: 100%;
		padding-block: var(--e-5) var(--e-7);
		overflow: auto;
		background: var(--bg-section);
	}

	.medida {
		position: relative;
		margin-inline: auto;
		box-shadow: var(--sombra-hoja);
	}

	.escala {
		position: relative;
		width: max-content;
		transform-origin: top left;
	}

	.canvas-container {
		position: relative;
		isolation: isolate;
		overflow: hidden;
		background: #ffffff;
		color: #000000;
	}

	.ayuda-vacia {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: start center;
		padding: 18% var(--e-5) var(--e-5);
		pointer-events: none;
		user-select: none;
	}

	.ayuda-vacia-caja {
		display: grid;
		gap: var(--e-2);
		max-width: 24rem;
		padding: var(--e-4) var(--e-5);
		border: 1.5px dashed var(--linea);
		border-radius: var(--radio);
		background: var(--hoja);
		color: var(--tinta);
		text-align: center;
		box-shadow: var(--sombra-hoja);
	}

	.ayuda-vacia-titulo {
		font-family: var(--letra-titulo);
		font-size: var(--t-medio);
		font-weight: 700;
		color: var(--tinta);
	}

	.ayuda-vacia-texto {
		color: var(--tinta-suave);
		font-size: var(--t-menor);
		line-height: 1.5;
	}

	@media (max-width: 900px) {
		.area {
			padding-block: var(--e-4) 4.5rem;
			overscroll-behavior: contain;
		}

		.con-panel .area {
			padding-bottom: var(--e-4);
		}

		.con-panel :global(.zoom) {
			display: none;
		}

		.ayuda-vacia {
			padding: var(--e-3);
		}

		.ayuda-vacia-caja {
			padding: var(--e-3) var(--e-4);
		}
	}
</style>
