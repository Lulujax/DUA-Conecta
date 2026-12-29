<script lang="ts">
	import Draggable from '$lib/editor/Draggable.svelte';
	import { editorStore } from '$lib/editor/editor.store.svelte';
	import type { Caja, Punto } from '$lib/editor/geometria';
	import { vista } from '$lib/editor/vista.svelte';
	import CapaInteraccion from './CapaInteraccion.svelte';
	import ControlZoom from './ControlZoom.svelte';
	import { ALTO_HOJA, ANCHO_HOJA } from '$lib/editor/tipos';

	const ESCALA_MAXIMA = 1.2;
	const MARGEN_LATERAL = 48;
	const MARGEN_TELEFONO = 24;

	let { hoja = $bindable(null) } = $props<{ hoja: HTMLDivElement | null }>();

	let anchoArea = $state(0);
	const margen = $derived(anchoArea < 700 ? MARGEN_TELEFONO : MARGEN_LATERAL);
	const escala = $derived(vista.escala);
	let area: HTMLDivElement;
	let zona = $state<Caja | null>(null);

	$effect(() => {
		vista.escalaAjustada = anchoArea > 0 ? Math.min(ESCALA_MAXIMA, (anchoArea - margen) / ANCHO_HOJA) : 1;
	});

	$effect(() => {
		area.addEventListener('wheel', acercarConRueda, { passive: false });
		return () => area.removeEventListener('wheel', acercarConRueda);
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
</script>

<div class="marco">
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
				</div>
				<CapaInteraccion {zona} {aPuntoDeHoja} />
			</div>
		</div>
	</div>
	<ControlZoom />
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

	@media (max-width: 900px) {
		.area {
			padding-block: var(--e-4);
		}
	}
</style>
