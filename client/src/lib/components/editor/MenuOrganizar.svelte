<script lang="ts">
	import AlignStartVertical from '@lucide/svelte/icons/align-start-vertical';
	import AlignCenterVertical from '@lucide/svelte/icons/align-center-vertical';
	import AlignEndVertical from '@lucide/svelte/icons/align-end-vertical';
	import AlignStartHorizontal from '@lucide/svelte/icons/align-start-horizontal';
	import AlignCenterHorizontal from '@lucide/svelte/icons/align-center-horizontal';
	import AlignEndHorizontal from '@lucide/svelte/icons/align-end-horizontal';
	import AlignHorizontalSpaceBetween from '@lucide/svelte/icons/align-horizontal-space-between';
	import AlignVerticalSpaceBetween from '@lucide/svelte/icons/align-vertical-space-between';
	import BringToFront from '@lucide/svelte/icons/bring-to-front';
	import SendToBack from '@lucide/svelte/icons/send-to-back';
	import ChevronUp from '@lucide/svelte/icons/chevron-up';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import SlidersHorizontal from '@lucide/svelte/icons/sliders-horizontal';
	import { editorStore } from '$lib/editor/editor.store.svelte';

	const ALINEAR = [
		{ modo: 'izquierda', nombre: 'A la izquierda', Icono: AlignStartVertical },
		{ modo: 'centro', nombre: 'Al centro', Icono: AlignCenterVertical },
		{ modo: 'derecha', nombre: 'A la derecha', Icono: AlignEndVertical },
		{ modo: 'arriba', nombre: 'Arriba', Icono: AlignStartHorizontal },
		{ modo: 'medio', nombre: 'En el medio', Icono: AlignCenterHorizontal },
		{ modo: 'abajo', nombre: 'Abajo', Icono: AlignEndHorizontal }
	] as const;
	const NIVELES = [
		{ movimiento: 'frente', nombre: 'Al frente', Icono: BringToFront },
		{ movimiento: 'subir', nombre: 'Subir uno', Icono: ChevronUp },
		{ movimiento: 'bajar', nombre: 'Bajar uno', Icono: ChevronDown },
		{ movimiento: 'fondo', nombre: 'Al fondo', Icono: SendToBack }
	] as const;
	const ANCHO_MENU = 292;
	const SEPARACION = 8;

	let boton: HTMLButtonElement;
	let posicion = $state({ izquierda: 0, arriba: 0 });

	const variosSueltos = $derived(editorStore.selectedIds.length > 1 && !editorStore.isGrouped);
	const porcentaje = $derived(Math.round((editorStore.selectedElement?.opacity ?? 1) * 100));

	function ubicar() {
		const limites = boton.getBoundingClientRect();
		posicion = {
			izquierda: Math.max(SEPARACION, Math.min(limites.left, window.innerWidth - ANCHO_MENU - SEPARACION)),
			arriba: limites.bottom + SEPARACION
		};
	}

	function cambiarOpacidad(valor: string, esFinal: boolean) {
		editorStore.updateSelectedElement({ opacity: Number(valor) / 100 }, esFinal);
	}
</script>

<button bind:this={boton} class="texto abrir" popovertarget="menu-organizar" onclick={ubicar}>
	<SlidersHorizontal size={18} aria-hidden="true" />Organizar
</button>
<div id="menu-organizar" popover="auto" style:left="{posicion.izquierda}px" style:top="{posicion.arriba}px" style:width="{ANCHO_MENU}px">
	<p>{variosSueltos ? 'Alinear entre ellos' : 'Alinear en la hoja'}</p>
	<div class="fila">
		{#each ALINEAR as { modo, nombre, Icono } (modo)}
			<button class="boton-icono" title={nombre} aria-label="Alinear: {nombre.toLowerCase()}" onclick={() => editorStore.align(modo)}>
				<Icono size={20} aria-hidden="true" />
			</button>
		{/each}
	</div>
	{#if variosSueltos && editorStore.selectedIds.length > 2}
		<p>Repartir a la misma distancia</p>
		<div class="fila dos">
			<button class="texto" onclick={() => editorStore.distribute('horizontal')}>
				<AlignHorizontalSpaceBetween size={18} aria-hidden="true" />A lo ancho
			</button>
			<button class="texto" onclick={() => editorStore.distribute('vertical')}>
				<AlignVerticalSpaceBetween size={18} aria-hidden="true" />A lo alto
			</button>
		</div>
	{/if}
	<p>Orden</p>
	<div class="fila dos">
		{#each NIVELES as { movimiento, nombre, Icono } (movimiento)}
			<button class="texto" onclick={() => editorStore.reorder(movimiento)}><Icono size={18} aria-hidden="true" />{nombre}</button>
		{/each}
	</div>
	<label for="opacidad">Opacidad: {porcentaje}%</label>
	<input
		id="opacidad"
		type="range"
		min="5"
		max="100"
		value={porcentaje}
		oninput={(evento) => cambiarOpacidad(evento.currentTarget.value, false)}
		onchange={(evento) => cambiarOpacidad(evento.currentTarget.value, true)}
	/>
</div>

<style>
	.abrir,
	.dos .texto {
		display: inline-flex;
		align-items: center;
		gap: var(--e-2);
	}

	[popover] {
		position: fixed;
		inset: auto;
		margin: 0;
		padding: var(--e-3);
		border: 1px solid var(--linea);
		border-radius: var(--radio);
		background: var(--hoja);
		color: var(--tinta);
		box-shadow: var(--sombra-hoja);
	}

	[popover] p,
	[popover] label {
		display: block;
		padding: var(--e-1) var(--e-1) 0;
		color: var(--tinta);
		font-size: var(--t-menor);
		font-weight: 700;
	}

	.fila {
		display: flex;
		padding-bottom: var(--e-2);
	}

	.fila .boton-icono {
		width: 44px;
		height: 44px;
	}

	.dos {
		display: grid;
		grid-template-columns: 1fr 1fr;
	}

	[popover] input[type='range'] {
		width: 100%;
		min-height: 36px;
	}

	@media (max-width: 900px) {
		[popover] {
			max-height: calc(100dvh - 200px);
			overflow-y: auto;
		}

		[popover] input[type='range'] {
			min-height: 44px;
		}
	}
</style>
