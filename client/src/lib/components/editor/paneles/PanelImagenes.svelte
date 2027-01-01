<script lang="ts">
	import { onDestroy } from 'svelte';
	import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
	import Search from '@lucide/svelte/icons/search';
	import Upload from '@lucide/svelte/icons/upload';
	import { CREDITO_PICTOGRAMAS } from '$lib/editor/creditoPictogramas';
	import { editorStore } from '$lib/editor/editor.store.svelte';
	import {
		LIMITE_BUSQUEDA_PICTOGRAMAS,
		buscarPictogramas,
		type PictogramaResultado
	} from '$lib/editor/pictogramas';
	import { panelAbierto } from '../panelAbierto.svelte';

	type PestanaImagenes = 'fotos' | 'pictogramas';
	type EstadoPictogramas = 'inicial' | 'cargando' | 'listo' | 'vacio' | 'error';

	const ESPERA_BUSQUEDA_MS = 350;

	let { alBuscar } = $props<{ alBuscar: () => void }>();

	let selectorArchivo: HTMLInputElement | null = $state(null);
	let pestana = $state<PestanaImagenes>('fotos');
	let consulta = $state('');
	let terminoBuscado = $state('');
	let conPalabra = $state(true);
	let resultados = $state<PictogramaResultado[]>([]);
	let credito = $state(CREDITO_PICTOGRAMAS);
	let estado = $state<EstadoPictogramas>('inicial');
	let mensajeError = $state('');

	let temporizador: ReturnType<typeof setTimeout> | null = null;
	let secuenciaBusqueda = 0;

	function cancelarTemporizador(): void {
		if (temporizador !== null) {
			clearTimeout(temporizador);
			temporizador = null;
		}
	}

	function subirImagen(evento: Event & { currentTarget: HTMLInputElement }): void {
		const archivo = evento.currentTarget.files?.[0];
		if (archivo) editorStore.addImage(archivo);
		evento.currentTarget.value = '';
		panelAbierto.cerrarEnTelefono();
	}

	function programarBusqueda(valor: string): void {
		consulta = valor;
		cancelarTemporizador();
		const limpio = valor.trim();
		if (limpio.length === 0) {
			secuenciaBusqueda += 1;
			terminoBuscado = '';
			resultados = [];
			mensajeError = '';
			estado = 'inicial';
			return;
		}
		temporizador = setTimeout(() => {
			temporizador = null;
			ejecutarBusqueda(limpio);
		}, ESPERA_BUSQUEDA_MS);
	}

	async function ejecutarBusqueda(termino: string): Promise<void> {
		const idActual = ++secuenciaBusqueda;
		terminoBuscado = termino;
		mensajeError = '';
		estado = 'cargando';

		const respuesta = await buscarPictogramas(termino, LIMITE_BUSQUEDA_PICTOGRAMAS);

		if (idActual !== secuenciaBusqueda) {
			return;
		}

		credito = respuesta.credito;
		if (respuesta.error) {
			resultados = [];
			mensajeError = respuesta.error;
			estado = 'error';
			return;
		}

		resultados = respuesta.pictogramas;
		estado = resultados.length > 0 ? 'listo' : 'vacio';
	}

	function reintentar(): void {
		const termino = (terminoBuscado || consulta).trim();
		if (termino.length === 0) {
			return;
		}
		cancelarTemporizador();
		ejecutarBusqueda(termino);
	}

	function agregarPictograma(pictograma: PictogramaResultado): void {
		const agregado = editorStore.addPictogram(pictograma, conPalabra);
		if (agregado) {
			panelAbierto.cerrarEnTelefono();
		}
	}

	onDestroy(() => {
		cancelarTemporizador();
		secuenciaBusqueda += 1;
	});
</script>

<h2>Imágenes</h2>

<div class="pestanas" role="tablist" aria-label="Tipo de imagen">
	<button
		type="button"
		role="tab"
		id="tab-imagenes-fotos"
		aria-selected={pestana === 'fotos'}
		aria-controls="panel-imagenes-fotos"
		onclick={() => (pestana = 'fotos')}
	>
		Fotos
	</button>
	<button
		type="button"
		role="tab"
		id="tab-imagenes-pictogramas"
		aria-selected={pestana === 'pictogramas'}
		aria-controls="panel-imagenes-pictogramas"
		onclick={() => (pestana = 'pictogramas')}
	>
		Pictogramas
	</button>
</div>

{#if pestana === 'fotos'}
	<div id="panel-imagenes-fotos" role="tabpanel" aria-labelledby="tab-imagenes-fotos">
		<p class="ayuda solo-teclado">También puedes arrastrar una foto a la hoja o pegarla con Ctrl+V.</p>
		<button type="button" class="opcion" onclick={alBuscar}>
			<Search size={20} aria-hidden="true" />Buscar imagen
		</button>
		<button type="button" class="opcion" onclick={() => selectorArchivo?.click()}>
			<Upload size={20} aria-hidden="true" />Subir imagen
		</button>
		<input
			bind:this={selectorArchivo}
			type="file"
			accept="image/*"
			onchange={subirImagen}
			hidden
			aria-label="Subir imagen"
		/>
	</div>
{:else}
	<div
		id="panel-imagenes-pictogramas"
		class="pictogramas"
		role="tabpanel"
		aria-labelledby="tab-imagenes-pictogramas"
	>
		<div class="campo-buscar">
			<label for="buscador-pictogramas" class="solo-lectores">Buscar pictogramas</label>
			<input
				id="buscador-pictogramas"
				class="entrada-busqueda"
				type="search"
				value={consulta}
				placeholder="Ej.: comer, agua, jugar"
				autocomplete="off"
				oninput={(evento) => programarBusqueda(evento.currentTarget.value)}
			/>
		</div>

		<label class="interruptor">
			<input type="checkbox" bind:checked={conPalabra} />
			<span class="pista" aria-hidden="true"></span>
			<span>Con palabra</span>
		</label>

		{#if estado === 'inicial'}
			<p class="ayuda">Escribe una palabra en español para buscar pictogramas.</p>
		{:else if estado === 'cargando'}
			<p class="estado" role="status">Buscando pictogramas…</p>
		{:else if estado === 'error'}
			<div class="estado-error" role="alert">
				<p class="mensaje-error">{mensajeError}</p>
				<button type="button" class="boton-reintentar" onclick={reintentar}>
					<RotateCcw size={16} aria-hidden="true" />Reintentar
				</button>
			</div>
		{:else if estado === 'vacio'}
			<p class="ayuda">No se encontraron pictogramas para «{terminoBuscado}». Prueba con otra palabra.</p>
		{:else}
			<div class="rejilla-pictogramas">
				{#each resultados as pictograma (pictograma.id)}
					<button
						type="button"
						class="tarjeta-pictograma"
						onclick={() => agregarPictograma(pictograma)}
						aria-label="Agregar pictograma {pictograma.palabra}"
					>
						<span class="marco-pictograma">
							<img src={pictograma.url} alt={pictograma.palabra} loading="lazy" />
						</span>
						<span class="etiqueta-pictograma">{pictograma.palabra}</span>
					</button>
				{/each}
			</div>
		{/if}

		<p class="credito">{credito}</p>
	</div>
{/if}

<style>
	.pestanas {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--e-1);
		margin: var(--e-2) 0 var(--e-3);
		padding: var(--e-1);
		border-radius: var(--radio);
		background: var(--papel);
	}

	.pestanas button {
		min-height: 44px;
		padding: var(--e-1) var(--e-2);
		border: 0;
		border-radius: calc(var(--radio) - 4px);
		background: transparent;
		color: var(--tinta-suave);
		font-size: var(--t-menor);
		font-weight: 700;
		cursor: pointer;
	}

	.pestanas button[aria-selected='true'] {
		background: var(--hoja);
		color: var(--boligrafo-fuerte);
		box-shadow: var(--sombra-hoja);
	}

	.pictogramas {
		display: grid;
		gap: var(--e-3);
	}

	.entrada-busqueda {
		width: 100%;
		min-height: 44px;
		padding: var(--e-2) var(--e-3);
		border: 1.5px solid var(--linea);
		border-radius: var(--radio);
		background: var(--papel);
		font-size: var(--t-menor);
	}

	.entrada-busqueda:focus-visible {
		border-color: var(--boligrafo);
	}

	.interruptor {
		position: relative;
		display: flex;
		align-items: center;
		gap: var(--e-2);
		min-height: 44px;
		padding-inline: var(--e-1);
		font-size: var(--t-menor);
		font-weight: 700;
		cursor: pointer;
	}

	.interruptor input {
		position: absolute;
		opacity: 0;
		width: 1px;
		height: 1px;
	}

	.pista {
		position: relative;
		flex-shrink: 0;
		width: 40px;
		height: 24px;
		border-radius: var(--radio-boton);
		background: var(--linea);
		transition: background-color 120ms;
	}

	.pista::after {
		position: absolute;
		top: 3px;
		left: 3px;
		width: 18px;
		height: 18px;
		border-radius: 50%;
		background: var(--text-on-primary);
		content: '';
		transition: transform 120ms;
	}

	.interruptor input:checked + .pista {
		background: var(--boligrafo);
	}

	.interruptor input:checked + .pista::after {
		transform: translateX(16px);
	}

	.interruptor input:focus-visible + .pista {
		outline: 3px solid var(--boligrafo);
		outline-offset: 2px;
	}

	.estado {
		padding: var(--e-2);
		color: var(--tinta-suave);
		font-size: var(--t-menor);
	}

	.estado-error {
		display: grid;
		justify-items: start;
		gap: var(--e-2);
		padding: var(--e-2);
		border: 1px solid var(--linea);
		border-radius: var(--radio);
		background: var(--papel);
		font-size: var(--t-menor);
	}

	.boton-reintentar {
		display: inline-flex;
		align-items: center;
		gap: var(--e-2);
		min-height: 44px;
		padding: var(--e-1) var(--e-3);
		border: 1.5px solid var(--boligrafo);
		border-radius: var(--radio-boton);
		background: var(--hoja);
		color: var(--boligrafo-fuerte);
		font-weight: 700;
		cursor: pointer;
	}

	.boton-reintentar:hover {
		background: var(--boligrafo-claro);
	}

	.rejilla-pictogramas {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--e-2);
	}

	.tarjeta-pictograma {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--e-1);
		min-height: 44px;
		padding: var(--e-1);
		border: 1.5px solid var(--linea);
		border-radius: var(--radio);
		background: var(--hoja);
		cursor: pointer;
	}

	.tarjeta-pictograma:hover {
		border-color: var(--boligrafo);
		background: var(--boligrafo-claro);
	}

	.marco-pictograma {
		display: grid;
		place-items: center;
		width: 100%;
		aspect-ratio: 1;
		padding: var(--e-1);
		border-radius: calc(var(--radio) - 4px);
		background: var(--text-on-primary);
		overflow: hidden;
	}

	.marco-pictograma img {
		width: 100%;
		height: 100%;
		object-fit: contain;
	}

	.etiqueta-pictograma {
		width: 100%;
		overflow: hidden;
		font-size: 0.75rem;
		line-height: 1.25;
		text-align: center;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.credito {
		padding-top: var(--e-2);
		border-top: 1px solid var(--linea);
		color: var(--tinta-suave);
		font-size: 0.75rem;
		line-height: 1.35;
	}

	@media (max-width: 900px) {
		.rejilla-pictogramas {
			grid-template-columns: repeat(auto-fill, minmax(84px, 1fr));
		}
	}
</style>
