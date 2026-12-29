<script lang="ts">
	import { onDestroy } from 'svelte';
	import { editorStore } from './editor.store.svelte';
	import { convertirDesplazamientoARecorte } from './movimientoRecorte';
	import {
		RECORTE_COMPLETO,
		arrastrarRecorte,
		estiloFotoRecortada,
		moverRecorte
	} from './recorte';
	import type { ElementoEditor, Esquina, Recorte } from './tipos';

	let { element, zoomScale = 1 } = $props<{
		element: ElementoEditor;
		zoomScale?: number;
	}>();

	const TIRADORES: readonly { esquina: Esquina; nombre: string; clase: string }[] = [
		{ esquina: 'tl', nombre: 'la esquina superior izquierda', clase: 'esquina tl' },
		{ esquina: 'tr', nombre: 'la esquina superior derecha', clase: 'esquina tr' },
		{ esquina: 'bl', nombre: 'la esquina inferior izquierda', clase: 'esquina bl' },
		{ esquina: 'br', nombre: 'la esquina inferior derecha', clase: 'esquina br' },
		{ esquina: 't', nombre: 'el borde superior', clase: 'lado t' },
		{ esquina: 'r', nombre: 'el borde derecho', clase: 'lado r' },
		{ esquina: 'b', nombre: 'el borde inferior', clase: 'lado b' },
		{ esquina: 'l', nombre: 'el borde izquierdo', clase: 'lado l' }
	];

	const recorteBase = $derived(element.crop ?? RECORTE_COMPLETO);
	const recorteActual = $derived(editorStore.draftCrop ?? recorteBase);
	const estiloBase = $derived(estiloFotoRecortada(recorteBase));
	const estiloElegido = $derived(estiloFotoRecortada(recorteActual));

	let limpiarArrastre: (() => void) | null = null;

	function registrarArrastre(
		alMover: (evento: PointerEvent) => void,
		alTerminar: (evento: PointerEvent) => void
	): void {
		limpiarArrastre?.();
		window.addEventListener('pointermove', alMover);
		window.addEventListener('pointerup', alTerminar);
		window.addEventListener('pointercancel', alTerminar);
		limpiarArrastre = () => {
			window.removeEventListener('pointermove', alMover);
			window.removeEventListener('pointerup', alTerminar);
			window.removeEventListener('pointercancel', alTerminar);
			limpiarArrastre = null;
		};
	}

	function iniciarArrastreTirador(evento: PointerEvent, esquina: Esquina): void {
		if (evento.pointerType === 'mouse' && evento.button !== 0) {
			return;
		}
		evento.preventDefault();
		evento.stopPropagation();

		const idPuntero = evento.pointerId;
		const inicioX = evento.clientX;
		const inicioY = evento.clientY;
		const recorteInicial: Recorte = { ...recorteActual };
		const elementoFijo: ElementoEditor = { ...element };

		function alMover(ev: PointerEvent): void {
			if (ev.pointerId !== idPuntero) {
				return;
			}
			const { dx, dy } = convertirDesplazamientoARecorte(
				elementoFijo,
				ev.clientX - inicioX,
				ev.clientY - inicioY,
				zoomScale
			);
			const actualizado = arrastrarRecorte(recorteInicial, esquina, dx, dy);
			editorStore.updateDraftCrop(actualizado);
		}

		function alTerminar(ev: PointerEvent): void {
			if (ev.pointerId !== idPuntero) {
				return;
			}
			limpiarArrastre?.();
		}

		registrarArrastre(alMover, alTerminar);
	}

	function iniciarMovimientoInterior(evento: PointerEvent): void {
		if (evento.pointerType === 'mouse' && evento.button !== 0) {
			return;
		}
		if ((evento.target as HTMLElement)?.closest('[data-tirador-recorte]')) {
			return;
		}
		evento.preventDefault();
		evento.stopPropagation();

		const idPuntero = evento.pointerId;
		const inicioX = evento.clientX;
		const inicioY = evento.clientY;
		const recorteInicial: Recorte = { ...recorteActual };
		const elementoFijo: ElementoEditor = { ...element };

		function alMover(ev: PointerEvent): void {
			if (ev.pointerId !== idPuntero) {
				return;
			}
			const { dx, dy } = convertirDesplazamientoARecorte(
				elementoFijo,
				ev.clientX - inicioX,
				ev.clientY - inicioY,
				zoomScale
			);
			const actualizado = moverRecorte(recorteInicial, dx, dy);
			editorStore.updateDraftCrop(actualizado);
		}

		function alTerminar(ev: PointerEvent): void {
			if (ev.pointerId !== idPuntero) {
				return;
			}
			limpiarArrastre?.();
		}

		registrarArrastre(alMover, alTerminar);
	}

	onDestroy(() => {
		limpiarArrastre?.();
	});
</script>

<div
	class="marco-foto"
	data-manejador
	style:width={estiloBase.width}
	style:height={estiloBase.height}
	style:left={estiloBase.left}
	style:top={estiloBase.top}
>
	<img src={element.url} alt="" class="foto-atenuada" draggable="false" />

	<div
		class="ventana-recorte"
		data-manejador
		role="application"
		aria-label="Mover zona de recorte"
		style:left="{recorteActual.x * 100}%"
		style:top="{recorteActual.y * 100}%"
		style:width="{recorteActual.width * 100}%"
		style:height="{recorteActual.height * 100}%"
		onpointerdown={iniciarMovimientoInterior}
	>
		<div class="recorte-nitido">
			<img
				src={element.url}
				alt="Vista previa del recorte"
				class="foto-nitida"
				draggable="false"
				style:width={estiloElegido.width}
				style:height={estiloElegido.height}
				style:left={estiloElegido.left}
				style:top={estiloElegido.top}
			/>
		</div>

		{#each TIRADORES as { esquina, nombre, clase } (esquina)}
			<div
				data-manejador
				data-tirador-recorte
				class="tirador {clase}"
				role="button"
				tabindex="-1"
				aria-label="Recortar desde {nombre}"
				onpointerdown={(evento) => iniciarArrastreTirador(evento, esquina)}
			></div>
		{/each}
	</div>
</div>

<style>
	.marco-foto {
		position: absolute;
		box-sizing: border-box;
		touch-action: none;
	}

	.foto-atenuada {
		position: absolute;
		inset: 0;
		display: block;
		width: 100%;
		height: 100%;
		max-width: none;
		max-height: none;
		object-fit: fill;
		opacity: 0.35;
		pointer-events: none;
	}

	.ventana-recorte {
		position: absolute;
		box-sizing: border-box;
		border: 2px solid var(--boligrafo);
		box-shadow: 0 0 0 1px var(--text-on-primary);
		cursor: move;
		touch-action: none;
	}

	.recorte-nitido {
		position: absolute;
		inset: 0;
		overflow: hidden;
		pointer-events: none;
	}

	.foto-nitida {
		position: absolute;
		display: block;
		max-width: none;
		max-height: none;
		object-fit: fill;
		pointer-events: none;
	}

	.tirador {
		position: absolute;
		z-index: 1010;
		background: var(--boligrafo-fuerte);
		border: 2px solid var(--text-on-primary);
		box-shadow: 0 1px 4px color-mix(in srgb, var(--tinta) 45%, transparent);
		pointer-events: auto;
		touch-action: none;
	}

	.tirador::after {
		position: absolute;
		inset: -10px;
		content: '';
	}

	.tirador.esquina {
		width: 22px;
		height: 22px;
		border-radius: 50%;
	}

	.tirador.tl {
		top: -11px;
		left: -11px;
		cursor: nwse-resize;
	}

	.tirador.tr {
		top: -11px;
		right: -11px;
		cursor: nesw-resize;
	}

	.tirador.bl {
		bottom: -11px;
		left: -11px;
		cursor: nesw-resize;
	}

	.tirador.br {
		right: -11px;
		bottom: -11px;
		cursor: nwse-resize;
	}

	.tirador.lado {
		border-radius: var(--radio-boton);
	}

	.tirador.t,
	.tirador.b {
		left: calc(50% - 14px);
		width: 28px;
		height: 12px;
		cursor: ns-resize;
	}

	.tirador.l,
	.tirador.r {
		top: calc(50% - 14px);
		width: 12px;
		height: 28px;
		cursor: ew-resize;
	}

	.tirador.t {
		top: -6px;
	}

	.tirador.b {
		bottom: -6px;
	}

	.tirador.l {
		left: -6px;
	}

	.tirador.r {
		right: -6px;
	}
</style>
