<script lang="ts">
	import { tick } from 'svelte';
	import Compass from '@lucide/svelte/icons/compass';
	import Ventana from '../ui/Ventana.svelte';

	interface FilaAtajo {
		readonly teclas: string;
		readonly descripcion: string;
	}

	const ATAJOS: readonly FilaAtajo[] = [
		{ teclas: 'Ctrl + S', descripcion: 'Guardar actividad' },
		{ teclas: 'Ctrl + Z', descripcion: 'Deshacer' },
		{ teclas: 'Ctrl + Shift + Z / Ctrl + Y', descripcion: 'Rehacer' },
		{ teclas: 'Ctrl + C', descripcion: 'Copiar selección' },
		{ teclas: 'Ctrl + X', descripcion: 'Cortar selección' },
		{ teclas: 'Ctrl + V', descripcion: 'Pegar' },
		{ teclas: 'Ctrl + D', descripcion: 'Duplicar selección' },
		{ teclas: 'Ctrl + A', descripcion: 'Seleccionar todo' },
		{ teclas: 'Ctrl + G', descripcion: 'Agrupar elementos' },
		{ teclas: 'Ctrl + Shift + G', descripcion: 'Desagrupar elementos' },
		{ teclas: 'Supr / Retroceso', descripcion: 'Borrar selección' },
		{ teclas: 'Flechas / Shift + flechas', descripcion: 'Mover 1 px o 10 px' },
		{ teclas: 'Escape', descripcion: 'Quitar selección' },
		{ teclas: 'Ctrl + rueda', descripcion: 'Acercar o alejar la hoja' }
	];

	const TOQUES: readonly FilaAtajo[] = [
		{ teclas: 'Un toque', descripcion: 'Elegir una pieza' },
		{ teclas: 'Tocar y arrastrar', descripcion: 'Mover la pieza elegida' },
		{ teclas: 'Dos toques', descripcion: 'Escribir en un texto o recortar una foto' },
		{ teclas: 'Dejar presionado', descripcion: 'Copiar, duplicar, agrupar o borrar' },
		{ teclas: 'Deslizar', descripcion: 'Subir y bajar la hoja' },
		{ teclas: 'Libro abierto', descripcion: 'Hacer la hoja más fácil de leer' }
	];

	let {
		abierta = false,
		alCerrar,
		alRepetirGuia
	} = $props<{
		abierta?: boolean;
		alCerrar: () => void;
		alRepetirGuia: () => void;
	}>();

	let botonGuia: HTMLButtonElement | null = $state(null);

	$effect(() => {
		if (abierta) {
			tick().then(() => {
				botonGuia?.focus();
			});
		}
	});
</script>

<Ventana {abierta} titulo="Ayuda y atajos" {alCerrar} ancho="32rem">
	<div class="cuerpo">
		<section class="bloque-guia">
			<p class="descripcion">
				¿Quieres repasar cómo funciona el editor? Puedes repetir el recorrido rápido en cualquier momento.
			</p>
			<button
				bind:this={botonGuia}
				type="button"
				class="boton"
				onclick={alRepetirGuia}
			>
				<Compass size={18} aria-hidden="true" />
				<span>Ver recorrido de inicio</span>
			</button>
		</section>

		<section class="bloque-atajos solo-tactil" aria-labelledby="titulo-toques">
			<h3 id="titulo-toques">Cómo se usa con el dedo</h3>
			<dl class="lista-atajos">
				{#each TOQUES as toque (toque.teclas)}
					<div class="fila">
						<dt><kbd>{toque.teclas}</kbd></dt>
						<dd>{toque.descripcion}</dd>
					</div>
				{/each}
			</dl>
		</section>

		<section class="bloque-atajos solo-teclado" aria-labelledby="titulo-atajos">
			<h3 id="titulo-atajos">Atajos del teclado</h3>
			<dl class="lista-atajos">
				{#each ATAJOS as atajo (atajo.teclas)}
					<div class="fila">
						<dt><kbd>{atajo.teclas}</kbd></dt>
						<dd>{atajo.descripcion}</dd>
					</div>
				{/each}
			</dl>
		</section>
	</div>
</Ventana>

<style>
	.cuerpo {
		display: grid;
		gap: var(--e-5);
	}

	.bloque-guia {
		display: grid;
		justify-items: start;
		gap: var(--e-3);
		padding-bottom: var(--e-4);
		border-bottom: 1px solid var(--linea);
	}

	.descripcion {
		color: var(--tinta-suave);
		font-size: var(--t-menor);
		line-height: 1.5;
	}

	.bloque-atajos h3 {
		margin-bottom: var(--e-3);
	}

	h3 {
		font-size: var(--t-base);
		color: var(--tinta);
	}

	.lista-atajos {
		display: grid;
		gap: var(--e-2);
		margin: 0;
	}

	.fila {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--e-2);
		padding-block: var(--e-1);
		border-bottom: 1px solid var(--linea);
	}

	.fila:last-child {
		border-bottom: 0;
	}

	dt {
		margin: 0;
	}

	dd {
		margin: 0;
		color: var(--tinta);
		font-size: var(--t-menor);
		text-align: right;
	}

	kbd {
		display: inline-block;
		padding: 2px var(--e-2);
		border: 1px solid var(--linea);
		border-radius: 6px;
		background: var(--papel);
		color: var(--tinta);
		font-family: var(--letra-texto);
		font-size: var(--t-menor);
		font-weight: 700;
	}

	@media (max-width: 480px) {
		.fila {
			flex-direction: column;
			align-items: flex-start;
		}

		dd {
			text-align: left;
		}
	}
</style>
