<script lang="ts">
	import { flushSync, onMount, onDestroy, tick } from 'svelte';
	import { sanitizeRichText } from '$lib/sanitize';
	import { editorStore } from './editor.store.svelte';
	import { calcularRotacion, redimensionar, type Caja } from './geometria';
	import { aumentoManejador, cabeManejadorLateral, cabenTodasLasEsquinas } from './manejadores';
	import { renderizarFormaSvg, renderizarTrazoSvg } from './renderForma';
	import { estiloFotoRecortada } from './recorte';
	import RecorteImagen from './RecorteImagen.svelte';
	import type { ElementoEditor, Esquina } from './tipos';

	let {
		element,
		isSelected,
		zoomScale = 1,
		conManejadores = false,
		onSelect
	} = $props<{
		element: ElementoEditor;
		isSelected: boolean;
		zoomScale?: number;
		conManejadores?: boolean;
		onSelect?: (id: number, e: MouseEvent | KeyboardEvent | TouchEvent | PointerEvent) => void;
	}>();

	const ESQUINAS: { valor: Esquina; nombre: string }[] = [
		{ valor: 'tl', nombre: 'la esquina superior izquierda' },
		{ valor: 'tr', nombre: 'la esquina superior derecha' },
		{ valor: 'bl', nombre: 'la esquina inferior izquierda' },
		{ valor: 'br', nombre: 'la esquina inferior derecha' }
	];
	const LADOS_HORIZONTALES: { valor: Esquina; nombre: string }[] = [
		{ valor: 'l', nombre: 'el lado izquierdo' },
		{ valor: 'r', nombre: 'el lado derecho' }
	];
	const LADOS_VERTICALES: { valor: Esquina; nombre: string }[] = [
		{ valor: 't', nombre: 'el lado superior' },
		{ valor: 'b', nombre: 'el lado inferior' }
	];
	const SIN_ALTO = ['line', 'dashed', 'arrow'];

	const lados = $derived.by(() => {
		if (element.type === 'image' || element.shapeType === 'circle') return [];
		if (element.type === 'text' || SIN_ALTO.includes(element.shapeType ?? '')) return LADOS_HORIZONTALES;
		return [...LADOS_HORIZONTALES, ...LADOS_VERTICALES];
	});

	const estaRecortando = $derived(
		element.type === 'image' && editorStore.croppingId === element.id
	);
	const estiloRecorte = $derived(
		element.type === 'image' && element.crop ? estiloFotoRecortada(element.crop) : null
	);

	let altoTexto = $state(0);
	const aumento = $derived(aumentoManejador(zoomScale));
	const altoMedido = $derived(element.type === 'text' ? altoTexto : element.height);

	let isEditing = $state(false);
	let textElementRef: HTMLElement | null = $state(null);
	let wrapperRef: HTMLElement | null = null;
	let ultimoToqueMs = 0;
	let limpiarInteraccionActiva: (() => void) | null = null;

	$effect(() => {
		if (textElementRef && element.type === 'text') {
			const safe = sanitizeRichText(element.content || '');
			if (textElementRef.innerHTML !== safe) {
				textElementRef.innerHTML = safe;
			}
		}
	});

	$effect(() => {
		if (!isSelected && isEditing) {
			guardarContenidoTexto();
			isEditing = false;
			window.getSelection()?.removeAllRanges();
		}
	});

	function registrarListenersVentana(
		alMover: (ev: PointerEvent) => void,
		alTerminar: (ev: PointerEvent) => void
	) {
		limpiarInteraccionActiva?.();
		window.addEventListener('pointermove', alMover);
		window.addEventListener('pointerup', alTerminar);
		window.addEventListener('pointercancel', alTerminar);
		limpiarInteraccionActiva = () => {
			window.removeEventListener('pointermove', alMover);
			window.removeEventListener('pointerup', alTerminar);
			window.removeEventListener('pointercancel', alTerminar);
			limpiarInteraccionActiva = null;
		};
	}

	function aplicarSeleccion(e: PointerEvent | KeyboardEvent, esMulti: boolean) {
		if (onSelect) {
			onSelect(element.id, e);
		} else {
			editorStore.selectElement(element.id, esMulti);
		}
	}

	function iniciarEdicionTexto() {
		if (element.type !== 'text' || element.locked) return;
		isEditing = true;
		requestAnimationFrame(() => {
			if (isEditing && textElementRef) {
				textElementRef.focus();
				document.execCommand('selectAll', false, undefined);
			}
		});
	}

	function iniciarEdicionConToque() {
		if (element.type !== 'text' || element.locked) return;
		flushSync(() => (isEditing = true));
		textElementRef?.focus();
		document.execCommand('selectAll', false, undefined);
	}

	function esperarToque(idPuntero: number, alTocar: () => void) {
		registrarListenersVentana(
			() => {},
			(ev) => {
				if (ev.pointerId !== idPuntero) return;
				limpiarInteraccionActiva?.();
				if (ev.type === 'pointerup') {
					alTocar();
				} else {
					ultimoToqueMs = 0;
				}
			}
		);
	}

	function iniciarRecorte() {
		if (element.type !== 'image' || element.locked || estaRecortando) return;
		editorStore.startCrop(element.id);
	}

	function manejarDobleClic(e: MouseEvent) {
		if (element.type === 'text' && (e.target as HTMLElement)?.closest('.text-content')) {
			e.stopPropagation();
			iniciarEdicionTexto();
		}
	}

	function manejarDobleClicContenedor(e: MouseEvent) {
		if (element.type === 'image' && !element.locked && !estaRecortando) {
			e.stopPropagation();
			iniciarRecorte();
		}
	}

	function alEjecutarComando(ev: CustomEvent) {
		const { command, value } = ev.detail;
		if (!textElementRef) return;
		if (!isEditing) {
			isEditing = true;
			requestAnimationFrame(() => {
				textElementRef?.focus();
				document.execCommand('selectAll', false, undefined);
				document.execCommand(command, false, value);
				guardarContenidoTexto();
				isEditing = false;
				window.getSelection()?.removeAllRanges();
			});
		} else {
			textElementRef.focus();
			document.execCommand(command, false, value);
			manejarEntradaTexto();
		}
	}

	function alAlternarLista(ev: CustomEvent) {
		const tipo = ev.detail?.type;
		if (tipo === 'ul' || tipo === 'ol') {
			alternarLista(tipo);
		}
	}

	async function alternarLista(tipoLista: 'ul' | 'ol') {
		if (!textElementRef) return;
		if (!isEditing) {
			isEditing = true;
			await tick();
		}
		textElementRef.focus();
		document.execCommand(tipoLista === 'ul' ? 'insertUnorderedList' : 'insertOrderedList');
		editorStore.updateElement(element.id, { content: textElementRef.innerHTML }, true);
	}

	onMount(() => {
		if (wrapperRef) {
			wrapperRef.addEventListener('toggle-list', alAlternarLista as EventListener);
			wrapperRef.addEventListener('exec-cmd', alEjecutarComando as EventListener);
		}
	});

	onDestroy(() => {
		limpiarInteraccionActiva?.();
		if (wrapperRef) {
			wrapperRef.removeEventListener('toggle-list', alAlternarLista as EventListener);
			wrapperRef.removeEventListener('exec-cmd', alEjecutarComando as EventListener);
		}
	});

	function manejarEntradaTexto() {
		if (!textElementRef) return;
		editorStore.updateElement(element.id, { content: textElementRef.innerHTML }, false);
	}

	function guardarContenidoTexto() {
		if (textElementRef) {
			editorStore.updateElement(element.id, { content: textElementRef.innerHTML }, true);
		}
	}

	function manejarSalidaTexto() {
		if (isEditing) {
			isEditing = false;
			editorStore.updateElement(
				element.id,
				{ content: textElementRef?.innerHTML ?? element.content },
				true
			);
		}
	}

	function iniciarArrastre(e: PointerEvent) {
		if (estaRecortando) return;
		if (e.pointerType === 'mouse' && e.button !== 0) return;
		if ((e.target as HTMLElement)?.closest('[data-manejador]')) return;

		if (isEditing) {
			if ((e.target as HTMLElement)?.closest('.text-content')) {
				e.stopPropagation();
				return;
			}
			manejarSalidaTexto();
		}

		if (e.pointerType === 'touch' && !element.locked && (element.type === 'text' || element.type === 'image')) {
			const ahora = Date.now();
			if (ahora - ultimoToqueMs < 350) {
				ultimoToqueMs = 0;
				e.preventDefault();
				e.stopPropagation();
				if (element.type === 'text') {
					esperarToque(e.pointerId, iniciarEdicionConToque);
				} else {
					iniciarRecorte();
				}
				return;
			}
			ultimoToqueMs = ahora;
		}

		e.preventDefault();
		e.stopPropagation();

		const esMulti = e.ctrlKey || e.metaKey || e.shiftKey;

		if (e.pointerType === 'touch' && !isSelected) {
			esperarToque(e.pointerId, () => aplicarSeleccion(e, esMulti));
			return;
		}

		let pendienteSeleccionUnica = false;

		if (!isSelected) {
			aplicarSeleccion(e, esMulti);
		} else if (esMulti) {
			aplicarSeleccion(e, true);
			return;
		} else {
			pendienteSeleccionUnica = true;
		}

		if (element.locked) return;

		const idPuntero = e.pointerId;
		const inicioX = e.clientX;
		const inicioY = e.clientY;
		let seMovio = false;

		editorStore.startMove();

		function alMover(ev: PointerEvent) {
			if (ev.pointerId !== idPuntero) return;
			const dx = (ev.clientX - inicioX) / zoomScale;
			const dy = (ev.clientY - inicioY) / zoomScale;
			if (!seMovio && (Math.abs(dx) > 2 || Math.abs(dy) > 2)) {
				seMovio = true;
			}
			if (seMovio) {
				editorStore.moveBy(dx, dy, !ev.altKey);
			}
		}

		function alTerminar(ev: PointerEvent) {
			if (ev.pointerId !== idPuntero) return;
			limpiarInteraccionActiva?.();
			editorStore.endMove();
			if (!seMovio && pendienteSeleccionUnica && ev.type === 'pointerup') {
				aplicarSeleccion(e, false);
			}
		}

		registrarListenersVentana(alMover, alTerminar);
	}

	function iniciarRedimension(e: PointerEvent, esquina: Esquina) {
		if (e.pointerType === 'mouse' && e.button !== 0) return;
		e.preventDefault();
		e.stopPropagation();

		const idPuntero = e.pointerId;
		const inicioX = e.clientX;
		const inicioY = e.clientY;
		const elementoInicial: ElementoEditor = { ...element };
		let ultimaCaja: Caja | null = null;

		function alMover(ev: PointerEvent) {
			if (ev.pointerId !== idPuntero) return;
			const dx = (ev.clientX - inicioX) / zoomScale;
			const dy = (ev.clientY - inicioY) / zoomScale;
			ultimaCaja = redimensionar(elementoInicial, esquina, dx, dy);
			editorStore.updateElement(element.id, ultimaCaja, false);
		}

		function alTerminar(ev: PointerEvent) {
			if (ev.pointerId !== idPuntero) return;
			limpiarInteraccionActiva?.();
			if (ultimaCaja) {
				editorStore.updateElement(element.id, ultimaCaja, true);
			}
		}

		registrarListenersVentana(alMover, alTerminar);
	}

	function iniciarRotacion(e: PointerEvent) {
		if (e.pointerType === 'mouse' && e.button !== 0) return;
		e.preventDefault();
		e.stopPropagation();
		if (!wrapperRef) return;

		const idPuntero = e.pointerId;
		const rect = wrapperRef.getBoundingClientRect();
		const centro = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
		const inicio = { x: e.clientX, y: e.clientY };
		const rotacionInicial = element.rotation || 0;
		let ultimaRotacion: number | null = null;

		function alMover(ev: PointerEvent) {
			if (ev.pointerId !== idPuntero) return;
			ultimaRotacion = calcularRotacion(
				centro,
				inicio,
				{ x: ev.clientX, y: ev.clientY },
				rotacionInicial
			);
			editorStore.updateElement(element.id, { rotation: ultimaRotacion }, false);
		}

		function alTerminar(ev: PointerEvent) {
			if (ev.pointerId !== idPuntero) return;
			limpiarInteraccionActiva?.();
			if (ultimaRotacion !== null) {
				editorStore.updateElement(element.id, { rotation: ultimaRotacion }, true);
			}
		}

		registrarListenersVentana(alMover, alTerminar);
	}
</script>

<div
	data-element-id={element.id}
	bind:this={wrapperRef}
	class="draggable-wrapper"
	class:selected={isSelected && !isEditing && !estaRecortando}
	class:editing={isEditing}
	class:recortando={estaRecortando}
	class:locked={element.locked}
	style:transform="translate({element.x}px, {element.y}px) rotate({element.rotation || 0}deg)"
	style:--aumento={aumento}
	style:width="{element.width}px"
	style:height={element.type === 'text' ? 'auto' : `${element.height}px`}
	style:min-height={element.type === 'text' ? '1.2em' : 'auto'}
	style:z-index={estaRecortando ? 999 : (element.z ?? 0)}
	style:opacity={element.opacity ?? 1}
	onpointerdown={iniciarArrastre}
	ondblclick={manejarDobleClicContenedor}
	onkeydown={(e) => {
		if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault();
			if (!isEditing && !estaRecortando) {
				aplicarSeleccion(e, e.ctrlKey || e.metaKey || e.shiftKey);
			}
		}
	}}
	role="button"
	tabindex={isEditing || estaRecortando ? -1 : 0}
	style:cursor={isEditing ? 'text' : estaRecortando || element.locked ? 'default' : 'grab'}
>
	<div class="flip-wrapper" style:transform={element.flipX ? 'scaleX(-1)' : 'none'}>
		{#if element.type === 'image'}
			{#if estaRecortando}
				<RecorteImagen {element} {zoomScale} />
			{:else if estiloRecorte}
				<div class="caja-recorte">
					<img
						src={element.url}
						alt="Elemento"
						class="imagen-recortada"
						data-recortada
						draggable="false"
						style:width={estiloRecorte.width}
						style:height={estiloRecorte.height}
						style:left={estiloRecorte.left}
						style:top={estiloRecorte.top}
					/>
				</div>
			{:else}
				<img src={element.url} alt="Elemento" class="element-content image-content" draggable="false" />
			{/if}
		{:else if element.type === 'text'}
			<div
				bind:this={textElementRef}
				bind:clientHeight={altoTexto}
				class="element-content text-content"
				role="textbox"
				aria-multiline="true"
				aria-label="Texto editable"
				tabindex={isEditing ? 0 : -1}
				style:font-size="{element.fontSize}px"
				style:color={element.color || '#000000'}
				style:font-family={element.fontFamily || 'Arial, sans-serif'}
				style:text-align={element.textAlign || 'left'}
				style:line-height={element.lineHeight || 1.4}
				contenteditable={isEditing ? 'true' : 'false'}
				oninput={manejarEntradaTexto}
				onpointerdown={(e) => {
					if (isEditing) e.stopPropagation();
				}}
				ondblclick={manejarDobleClic}
				onblur={manejarSalidaTexto}
				spellcheck="false"
			></div>
		{:else if element.type === 'shape'}
			<div class="element-content shape-content" style:width="100%" style:height="100%">
				{@html renderizarFormaSvg(element)}
			</div>
		{:else if element.type === 'drawing'}
			<div class="element-content shape-content">
				{@html renderizarTrazoSvg(element)}
			</div>
		{/if}
	</div>

	{#if isSelected && conManejadores && !isEditing && !estaRecortando && !element.locked}
		<div
			data-manejador
			class="rotate-handle"
			role="button"
			tabindex="-1"
			aria-label="Rotar"
			onpointerdown={iniciarRotacion}
			title="Rotar"
		>
			<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
				<path d="M23 4v6h-6"></path>
				<path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path>
			</svg>
		</div>
		{#each ESQUINAS as { valor, nombre } (valor)}
			<div
				data-manejador
				class="resize-handle {valor}"
				class:apretado={valor !== 'br' && !cabenTodasLasEsquinas(element.width, altoMedido, zoomScale)}
				role="button"
				tabindex="-1"
				aria-label="Redimensionar desde {nombre}"
				onpointerdown={(e) => iniciarRedimension(e, valor)}
			></div>
		{/each}
		{#each lados as { valor, nombre } (valor)}
			<div
				data-manejador
				class="side-handle {valor}"
				class:apretado={!cabeManejadorLateral(valor === 'l' || valor === 'r' ? altoMedido : element.width, zoomScale)}
				role="button"
				tabindex="-1"
				aria-label="Estirar desde {nombre}"
				onpointerdown={(e) => iniciarRedimension(e, valor)}
			></div>
		{/each}
	{/if}
</div>

<style>
	.draggable-wrapper { position: absolute; cursor: grab; border: 1px dashed transparent; transition: border-color 0.2s ease, box-shadow 0.2s ease; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; box-sizing: border-box; touch-action: manipulation; }
	.draggable-wrapper.selected, .draggable-wrapper.recortando { touch-action: none; }
	.flip-wrapper { position: relative; width: 100%; height: 100%; }
	.draggable-wrapper:hover:not(.editing):not(.recortando) { border-color: rgba(160, 132, 232, 0.5); box-shadow: 0 0 0 1px rgba(160, 132, 232, 0.3); }
	.draggable-wrapper.recortando { border-color: transparent; box-shadow: none; }
	.draggable-wrapper.selected { border: 1px solid var(--primary-color, #A084E8); box-shadow: 0 0 0 1px var(--primary-color, #A084E8); pointer-events: auto; }
	.draggable-wrapper.editing { border: 1px solid var(--primary-color, #A084E8); cursor: text; box-shadow: none; }
	.element-content { width: 100%; height: 100%; display: block; box-sizing: border-box; position: relative; }
	.image-content { object-fit: contain; pointer-events: none; width: 100%; height: 100%; }
	.caja-recorte { position: relative; width: 100%; height: 100%; overflow: hidden; pointer-events: none; }
	.imagen-recortada { position: absolute; display: block; max-width: none; max-height: none; object-fit: fill; pointer-events: none; }
	.text-content { pointer-events: auto; cursor: default; overflow-wrap: break-word; word-break: break-word; white-space: pre-wrap; outline: none; padding: 2px 4px; min-height: 1.2em; height: auto; }
	.text-content :global(ul), .text-content :global(ol) { margin: 0; padding-left: 1.5em; }
	.text-content[contenteditable="true"] { cursor: text; -webkit-user-select: text; user-select: text; }
	.text-content:focus { box-shadow: 0 0 0 2px rgba(160, 132, 232, 0.3); outline: none; }
	.text-content[contenteditable="false"] { cursor: grab; pointer-events: auto; }
	.resize-handle, .rotate-handle { position: absolute; width: 24px; height: 24px; background: #8667c8; border: 2px solid white; border-radius: 50%; box-shadow: 0 1px 4px rgba(61, 36, 108, 0.45); z-index: 1005; pointer-events: auto; display: flex; align-items: center; justify-content: center; }
	.rotate-handle { top: -40px; left: 50%; transform: translateX(-50%); cursor: grab; }
	.rotate-handle:active { cursor: grabbing; background-color: #3d246c; }
	.rotate-handle::before { content: ''; position: absolute; width: 2px; height: 14px; background: #8667c8; top: 24px; left: 50%; transform: translateX(-50%); z-index: -1; }
	.rotate-handle svg { width: 16px; height: 16px; color: white; flex-shrink: 0; }
	.resize-handle.tl { top: -12px; left: -12px; cursor: nwse-resize; }
	.resize-handle.tr { top: -12px; right: -12px; cursor: nesw-resize; }
	.resize-handle.bl { bottom: -12px; left: -12px; cursor: nesw-resize; }
	.resize-handle.br { bottom: -12px; right: -12px; cursor: nwse-resize; }
	.side-handle { position: absolute; z-index: 1004; background: #8667c8; border: 2px solid white; border-radius: 999px; box-shadow: 0 1px 4px rgba(61, 36, 108, 0.45); pointer-events: auto; }
	.side-handle.l, .side-handle.r { top: calc(50% - 12px); width: 12px; height: 24px; cursor: ew-resize; }
	.side-handle.t, .side-handle.b { left: calc(50% - 12px); width: 24px; height: 12px; cursor: ns-resize; }
	.side-handle.l { left: -6px; }
	.side-handle.r { right: -6px; }
	.side-handle.t { top: -6px; }
	.side-handle.b { bottom: -6px; }
	@media (pointer: coarse) {
		.resize-handle, .side-handle, .rotate-handle { scale: var(--aumento); }
		.resize-handle::after, .side-handle::after, .rotate-handle::after { content: ''; position: absolute; inset: -6px; }
		.resize-handle { transform-origin: center; }
		.resize-handle.tl { translate: -6px -6px; }
		.resize-handle.tr { translate: 6px -6px; }
		.resize-handle.bl { translate: -6px 6px; }
		.resize-handle.br { translate: 6px 6px; }
		.rotate-handle { top: calc(-12px - 16px * var(--aumento)); }
		.rotate-handle::before { height: 4px; }
		.side-handle.apretado, .resize-handle.apretado { display: none; }
	}
	.draggable-wrapper.locked.selected { border-style: dashed; }
	.shape-content :global(svg) { flex-shrink: 0; }
	.shape-content { display: flex; align-items: center; justify-content: center; overflow: visible; pointer-events: none; }
</style>
