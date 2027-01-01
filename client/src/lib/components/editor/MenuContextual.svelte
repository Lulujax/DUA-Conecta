<script lang="ts">
	import { tick } from 'svelte';
	import BringToFront from '@lucide/svelte/icons/bring-to-front';
	import CheckCheck from '@lucide/svelte/icons/check-check';
	import Clipboard from '@lucide/svelte/icons/clipboard';
	import Copy from '@lucide/svelte/icons/copy';
	import Group from '@lucide/svelte/icons/group';
	import Lock from '@lucide/svelte/icons/lock';
	import LockOpen from '@lucide/svelte/icons/lock-open';
	import Scissors from '@lucide/svelte/icons/scissors';
	import SendToBack from '@lucide/svelte/icons/send-to-back';
	import Trash2 from '@lucide/svelte/icons/trash-2';
	import Ungroup from '@lucide/svelte/icons/ungroup';
	import {
		posicionMenu,
		type AccionMenu,
		type OpcionMenu
	} from '$lib/editor/opcionesMenu';

	let {
		abierto = false,
		x = 0,
		y = 0,
		opciones = [],
		alElegir,
		alCerrar
	} = $props<{
		abierto?: boolean;
		x?: number;
		y?: number;
		opciones?: OpcionMenu[];
		alElegir: (accion: AccionMenu) => void;
		alCerrar: () => void;
	}>();

	let menuRef: HTMLDivElement | null = $state(null);
	let ubicacion = $state({ x: 8, y: 8 });
	let elementoPrevio: HTMLElement | null = null;
	let estabaAbierto = false;
	let debeRestaurarFoco = false;

	function restaurarFoco(): void {
		if (elementoPrevio && document.contains(elementoPrevio)) {
			elementoPrevio.focus();
		}
		elementoPrevio = null;
	}

	function obtenerBotones(): HTMLButtonElement[] {
		if (!menuRef) {
			return [];
		}
		return Array.from(menuRef.querySelectorAll<HTMLButtonElement>('[role="menuitem"]'));
	}

	function enfocarIndice(indice: number): void {
		const botones = obtenerBotones();
		if (botones.length === 0) {
			return;
		}
		const seguro = ((indice % botones.length) + botones.length) % botones.length;
		botones[seguro].focus();
	}

	function actualizarPosicion(): void {
		if (!menuRef || typeof window === 'undefined') {
			return;
		}
		const ancho = menuRef.offsetWidth;
		const alto = menuRef.offsetHeight;
		ubicacion = posicionMenu({
			x,
			y,
			ancho,
			alto,
			anchoPantalla: window.innerWidth,
			altoPantalla: window.innerHeight
		});
	}

	function cerrar(restaurar: boolean): void {
		debeRestaurarFoco = restaurar;
		alCerrar();
	}

	function elegir(accion: AccionMenu): void {
		alElegir(accion);
		cerrar(true);
	}

	function manejarTecla(evento: KeyboardEvent): void {
		const botones = obtenerBotones();
		const total = botones.length;
		if (total === 0) {
			return;
		}
		const indiceActual = botones.findIndex((boton) => boton === document.activeElement);

		switch (evento.key) {
			case 'ArrowDown':
				evento.preventDefault();
				evento.stopPropagation();
				enfocarIndice(indiceActual === -1 ? 0 : indiceActual + 1);
				break;
			case 'ArrowUp':
				evento.preventDefault();
				evento.stopPropagation();
				enfocarIndice(indiceActual === -1 ? total - 1 : indiceActual - 1);
				break;
			case 'Home':
				evento.preventDefault();
				evento.stopPropagation();
				enfocarIndice(0);
				break;
			case 'End':
				evento.preventDefault();
				evento.stopPropagation();
				enfocarIndice(total - 1);
				break;
			case 'Enter':
			case ' ':
				if (indiceActual >= 0 && opciones[indiceActual]) {
					evento.preventDefault();
					evento.stopPropagation();
					elegir(opciones[indiceActual].accion);
				}
				break;
			case 'Escape':
				evento.preventDefault();
				evento.stopPropagation();
				cerrar(true);
				break;
			case 'Tab':
				evento.stopPropagation();
				cerrar(true);
				break;
		}
	}

	$effect(() => {
		if (abierto && !estabaAbierto) {
			estabaAbierto = true;
			debeRestaurarFoco = false;
			elementoPrevio =
				document.activeElement instanceof HTMLElement ? document.activeElement : null;
			tick().then(() => {
				actualizarPosicion();
				enfocarIndice(0);
			});
		} else if (!abierto && estabaAbierto) {
			estabaAbierto = false;
			if (debeRestaurarFoco) {
				restaurarFoco();
			} else {
				elementoPrevio = null;
			}
			debeRestaurarFoco = false;
		}
	});

	$effect(() => {
		if (!abierto) {
			return;
		}
		void x;
		void y;
		void opciones;
		tick().then(actualizarPosicion);

		const alTocarFuera = (evento: PointerEvent) => {
			const destino = evento.target as Node | null;
			if (!destino || !menuRef?.contains(destino)) {
				cerrar(false);
			}
		};
		const alCambiarVentana = () => {
			cerrar(false);
		};
		window.addEventListener('pointerdown', alTocarFuera, true);
		window.addEventListener('resize', alCambiarVentana);
		return () => {
			window.removeEventListener('pointerdown', alTocarFuera, true);
			window.removeEventListener('resize', alCambiarVentana);
		};
	});
</script>

{#if abierto && opciones.length > 0}
	<div
		bind:this={menuRef}
		class="menu-contextual"
		role="menu"
		aria-label="Opciones rápidas"
		tabindex="-1"
		style:left="{ubicacion.x}px"
		style:top="{ubicacion.y}px"
		onkeydown={manejarTecla}
	>
		{#each opciones as opcion (opcion.accion)}
			<button
				type="button"
				role="menuitem"
				class="opcion-menu"
				class:peligro={opcion.accion === 'borrar'}
				onclick={() => elegir(opcion.accion)}
			>
				<span class="etiqueta">
					{#if opcion.accion === 'copiar' || opcion.accion === 'duplicar'}
						<Copy size={18} aria-hidden="true" />
					{:else if opcion.accion === 'cortar'}
						<Scissors size={18} aria-hidden="true" />
					{:else if opcion.accion === 'pegar'}
						<Clipboard size={18} aria-hidden="true" />
					{:else if opcion.accion === 'frente'}
						<BringToFront size={18} aria-hidden="true" />
					{:else if opcion.accion === 'fondo'}
						<SendToBack size={18} aria-hidden="true" />
					{:else if opcion.accion === 'agrupar'}
						<Group size={18} aria-hidden="true" />
					{:else if opcion.accion === 'desagrupar'}
						<Ungroup size={18} aria-hidden="true" />
					{:else if opcion.accion === 'bloquear'}
						<Lock size={18} aria-hidden="true" />
					{:else if opcion.accion === 'desbloquear'}
						<LockOpen size={18} aria-hidden="true" />
					{:else if opcion.accion === 'borrar'}
						<Trash2 size={18} aria-hidden="true" />
					{:else}
						<CheckCheck size={18} aria-hidden="true" />
					{/if}
					<span>{opcion.texto}</span>
				</span>
				{#if opcion.atajo}
					<kbd class="atajo solo-teclado">{opcion.atajo}</kbd>
				{/if}
			</button>
		{/each}
	</div>
{/if}

<style>
	.menu-contextual {
		position: fixed;
		z-index: 1500;
		display: grid;
		gap: 2px;
		min-width: 224px;
		max-width: calc(100vw - 16px);
		padding: var(--e-1);
		border: 1px solid var(--linea);
		border-radius: var(--radio);
		background: var(--hoja);
		color: var(--tinta);
		box-shadow: var(--sombra-flotante);
	}

	.opcion-menu {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--e-4);
		width: 100%;
		min-height: 44px;
		padding: var(--e-2) var(--e-3);
		border: 0;
		border-radius: calc(var(--radio) - 4px);
		background: transparent;
		color: var(--tinta);
		text-align: left;
		cursor: pointer;
	}

	.opcion-menu:hover,
	.opcion-menu:focus-visible {
		background: var(--boligrafo-claro);
		color: var(--boligrafo-fuerte);
	}

	.opcion-menu.peligro {
		color: var(--error);
	}

	.opcion-menu.peligro:hover,
	.opcion-menu.peligro:focus-visible {
		background: var(--margen-claro);
		color: var(--error);
	}

	.etiqueta {
		display: inline-flex;
		align-items: center;
		gap: var(--e-2);
		white-space: nowrap;
	}

	.atajo {
		color: var(--tinta-suave);
		font-family: var(--letra-texto);
		font-size: var(--t-menor);
		white-space: nowrap;
	}
</style>
