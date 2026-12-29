<script lang="ts">
	import { editorStore } from '$lib/editor/editor.store.svelte';
	import type { Caja, Punto } from '$lib/editor/geometria';
	import { herramienta } from '$lib/editor/herramienta.svelte';
	import { ALTO_HOJA, ANCHO_HOJA } from '$lib/editor/tipos';
	import { rutaTrazo } from '$lib/editor/trazos';

	let { zona, aPuntoDeHoja } = $props<{
		zona: Caja | null;
		aPuntoDeHoja: (evento: PointerEvent) => Punto;
	}>();

	let puntos = $state<Punto[]>([]);
	let puntoBorrador = $state<Punto | null>(null);
	let punteroActivo: number | null = null;

	const ruta = $derived(
		puntos.length > 0
			? rutaTrazo(puntos.flatMap(({ x, y }) => [x / ANCHO_HOJA, y / ALTO_HOJA]), ANCHO_HOJA, ALTO_HOJA)
			: ''
	);

	function empezar(evento: PointerEvent & { currentTarget: HTMLElement }) {
		if (punteroActivo !== null || (evento.pointerType === 'mouse' && evento.button !== 0)) return;
		evento.preventDefault();
		punteroActivo = evento.pointerId;
		evento.currentTarget.setPointerCapture(evento.pointerId);
		const punto = aPuntoDeHoja(evento);
		if (herramienta.modo === 'borrador') borrar(punto);
		else puntos = [punto];
	}

	function seguir(evento: PointerEvent) {
		const punto = aPuntoDeHoja(evento);
		if (herramienta.modo === 'borrador') puntoBorrador = punto;
		if (evento.pointerId !== punteroActivo) return;
		if (herramienta.modo === 'borrador') borrar(punto);
		else puntos = evento.shiftKey ? [puntos[0], punto] : [...puntos, punto];
	}

	function terminar(evento: PointerEvent) {
		if (evento.pointerId !== punteroActivo) return;
		punteroActivo = null;
		if (herramienta.modo === 'borrador') {
			editorStore.endErase();
			return;
		}
		if (puntos.length === 0) return;
		const { color, grosor, opacidad } = herramienta;
		editorStore.addDrawing($state.snapshot(puntos), { color, grosor, opacidad });
		puntos = [];
	}

	function borrar(punto: Punto) {
		puntoBorrador = punto;
		editorStore.eraseAt(punto, herramienta.grosor);
	}
</script>

{#if herramienta.estaDibujando}
	<div
		class="lienzo"
		class:borrando={herramienta.modo === 'borrador'}
		role="application"
		aria-label="Dibuja sobre la hoja"
		onpointerdown={empezar}
		onpointermove={seguir}
		onpointerup={terminar}
		onpointercancel={terminar}
		onpointerleave={() => (puntoBorrador = null)}
	></div>
{/if}

<svg viewBox="0 0 {ANCHO_HOJA} {ALTO_HOJA}" width={ANCHO_HOJA} height={ALTO_HOJA} aria-hidden="true">
	{#if ruta}
		<path d={ruta} stroke={herramienta.color} stroke-width={herramienta.grosor} stroke-opacity={herramienta.opacidad} />
	{/if}
	{#if puntoBorrador && herramienta.modo === 'borrador'}
		<circle class="goma" cx={puntoBorrador.x} cy={puntoBorrador.y} r={herramienta.grosor} />
	{/if}
	{#if editorStore.guias.vertical !== null}
		<line class="guia" x1={editorStore.guias.vertical} x2={editorStore.guias.vertical} y1="0" y2={ALTO_HOJA} />
	{/if}
	{#if editorStore.guias.horizontal !== null}
		<line class="guia" x1="0" x2={ANCHO_HOJA} y1={editorStore.guias.horizontal} y2={editorStore.guias.horizontal} />
	{/if}
	{#if zona}
		<rect class="zona" x={zona.x} y={zona.y} width={zona.width} height={zona.height} />
	{/if}
</svg>

<style>
	.lienzo,
	svg {
		position: absolute;
		inset: 0;
	}

	.lienzo {
		cursor: crosshair;
		touch-action: none;
	}

	.lienzo.borrando {
		cursor: none;
	}

	svg {
		pointer-events: none;
	}

	path {
		fill: none;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.goma {
		fill: rgb(255 255 255 / 0.6);
		stroke: #3d246c;
		stroke-width: 1.5;
	}

	.guia {
		stroke: #e75a9b;
		stroke-width: 1.5;
	}

	.zona {
		fill: rgb(134 103 200 / 0.15);
		stroke: #8667c8;
		stroke-width: 1.5;
	}
</style>
