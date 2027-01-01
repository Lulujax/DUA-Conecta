<script module lang="ts">
	let contadorVentanas = 0;
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import X from '@lucide/svelte/icons/x';

	let {
		abierta = false,
		titulo,
		alCerrar,
		children,
		ancho = '32rem'
	} = $props<{
		abierta: boolean;
		titulo: string;
		alCerrar: () => void;
		children: Snippet;
		ancho?: string;
	}>();

	const idTitulo = `ventana-titulo-${++contadorVentanas}`;

	let dialogo: HTMLDialogElement | null = $state(null);
	let elementoPrevio: HTMLElement | null = null;

	$effect(() => {
		const elemento = dialogo;
		if (!elemento) return;

		if (abierta && !elemento.open) {
			elementoPrevio =
				document.activeElement instanceof HTMLElement ? document.activeElement : null;
			elemento.showModal();
		} else if (!abierta && elemento.open) {
			elemento.close();
			if (elementoPrevio && document.contains(elementoPrevio)) {
				elementoPrevio.focus();
			}
			elementoPrevio = null;
		}
	});

	$effect(() => {
		const elemento = dialogo;
		if (!elemento) return;

		function manejarCancelar(evento: Event): void {
			evento.preventDefault();
			alCerrar();
		}

		function manejarClic(evento: MouseEvent): void {
			if (evento.target === elemento) {
				alCerrar();
			}
		}

		elemento.addEventListener('cancel', manejarCancelar);
		elemento.addEventListener('click', manejarClic);

		return () => {
			elemento.removeEventListener('cancel', manejarCancelar);
			elemento.removeEventListener('click', manejarClic);
		};
	});
</script>

<dialog
	bind:this={dialogo}
	class="ventana"
	aria-labelledby={idTitulo}
	style:--ancho-ventana={ancho}
>
	<div class="interior">
		<header class="encabezado">
			<h2 id={idTitulo}>{titulo}</h2>
			<button
				type="button"
				class="boton-icono"
				onclick={alCerrar}
				aria-label="Cerrar"
				title="Cerrar"
			>
				<X size={20} aria-hidden="true" />
			</button>
		</header>
		<div class="contenido">
			{@render children()}
		</div>
	</div>
</dialog>

<style>
	.ventana {
		width: min(var(--ancho-ventana), calc(100vw - 2rem));
		max-width: 100%;
		max-height: calc(100dvh - 2rem);
		padding: 0;
		border: 1px solid var(--linea);
		border-radius: var(--radio);
		background: var(--hoja);
		color: var(--tinta);
		box-shadow: var(--sombra-flotante);
		overflow: hidden;
	}

	.ventana::backdrop {
		background: var(--velo);
	}

	.interior {
		display: flex;
		flex-direction: column;
		max-height: calc(100dvh - 2rem);
	}

	.encabezado {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--e-3);
		padding: var(--e-4) var(--e-4) var(--e-4) var(--e-5);
		border-bottom: 1px solid var(--linea);
	}

	h2 {
		font-size: var(--t-medio);
		text-align: left;
	}

	.contenido {
		padding: var(--e-5);
		overflow-y: auto;
	}

	@media (max-width: 480px) {
		.encabezado {
			padding: var(--e-3) var(--e-3) var(--e-3) var(--e-4);
		}

		.contenido {
			padding: var(--e-4);
		}
	}

	@media (max-width: 480px) {
		.ventana {
			width: calc(100vw - 1.5rem);
		}

		.contenido {
			overscroll-behavior: contain;
		}

		.contenido :global(.acciones) {
			flex-wrap: wrap-reverse;
			gap: var(--e-2);
		}

		.contenido :global(.acciones .boton) {
			flex: 1 1 auto;
		}
	}
</style>
