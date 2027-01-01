<script module lang="ts">
	let contadorBuscadores = 0;
</script>

<script lang="ts">
	import { tick } from 'svelte';
	import Search from '@lucide/svelte/icons/search';
	import { api } from '$lib/api';
	import Ventana from './Ventana.svelte';

	interface ResultadoImagen {
		webformatURL: string;
		previewURL: string;
		tags?: string;
	}

	let {
		isOpen = false,
		onSelect,
		onClose
	} = $props<{
		isOpen: boolean;
		onSelect: (url: string) => void;
		onClose: () => void;
	}>();

	const idCampo = `buscar-imagenes-${++contadorBuscadores}`;

	let consulta = $state('');
	let terminoBuscado = $state('');
	let resultados = $state<ResultadoImagen[]>([]);
	let buscando = $state(false);
	let yaBusco = $state(false);
	let errorBusqueda = $state('');
	let errorCampo = $state('');
	let campoBusqueda: HTMLInputElement | null = $state(null);

	let secuenciaBusqueda = 0;

	$effect(() => {
		if (isOpen) {
			tick().then(() => {
				campoBusqueda?.focus();
			});
		}
	});

	function limpiarEstado(): void {
		secuenciaBusqueda += 1;
		consulta = '';
		terminoBuscado = '';
		resultados = [];
		buscando = false;
		yaBusco = false;
		errorBusqueda = '';
		errorCampo = '';
	}

	async function ejecutarBusqueda(termino: string): Promise<void> {
		if (typeof termino !== 'string') {
			throw new Error('El término de búsqueda debe ser una cadena de caracteres.');
		}
		const limpio = termino.trim();
		if (limpio.length === 0) {
			errorCampo = 'Escribe una palabra para buscar.';
			campoBusqueda?.focus();
			return;
		}

		errorCampo = '';
		errorBusqueda = '';
		buscando = true;
		yaBusco = true;
		terminoBuscado = limpio;

		const idActual = ++secuenciaBusqueda;
		const res = await api.get(`/api/pixabay?q=${encodeURIComponent(limpio)}`);

		if (idActual !== secuenciaBusqueda) {
			return;
		}

		buscando = false;
		if (res.error) {
			resultados = [];
			errorBusqueda = res.error;
			return;
		}

		resultados = Array.isArray(res.hits) ? (res.hits as ResultadoImagen[]) : [];
	}

	function manejarEnvio(evento: SubmitEvent): void {
		evento.preventDefault();
		ejecutarBusqueda(consulta);
	}

	function reintentar(): void {
		ejecutarBusqueda(terminoBuscado || consulta);
	}

	function seleccionarImagen(url: string): void {
		onSelect(url);
		limpiarEstado();
		onClose();
	}

	function cerrar(): void {
		limpiarEstado();
		onClose();
	}

	function descripcionImagen(imagen: ResultadoImagen): string {
		const etiquetas = imagen.tags?.trim();
		return etiquetas ? `Insertar imagen: ${etiquetas}` : 'Insertar imagen encontrada';
	}
</script>

<Ventana abierta={isOpen} titulo="Buscar imágenes" alCerrar={cerrar} ancho="46rem">
	<div class="buscador">
		<form class="barra-busqueda" onsubmit={manejarEnvio} novalidate>
			<div class="campo campo-busqueda">
				<label for={idCampo}>Palabra clave</label>
				<div class="fila-busqueda">
					<input
						bind:this={campoBusqueda}
						id={idCampo}
						class="entrada"
						type="search"
						bind:value={consulta}
						placeholder="Por ejemplo: perro, escuela, sol"
						autocomplete="off"
						aria-invalid={errorCampo ? 'true' : undefined}
						aria-describedby={errorCampo ? `${idCampo}-error` : undefined}
					/>
					<button type="submit" class="boton">
						<Search size={18} aria-hidden="true" />
						<span>{buscando ? 'Buscando…' : 'Buscar'}</span>
					</button>
				</div>
				{#if errorCampo}
					<p id="{idCampo}-error" class="mensaje-error" role="alert">{errorCampo}</p>
				{/if}
			</div>
		</form>

		<div class="zona-resultados">
			{#if buscando}
				<p class="cargando" role="status">Buscando imágenes…</p>
			{:else if errorBusqueda}
				<div class="estado-error" role="alert">
					<p class="mensaje-error">{errorBusqueda}</p>
					<button type="button" class="boton boton-secundario" onclick={reintentar}>
						Reintentar
					</button>
				</div>
			{:else if yaBusco && resultados.length === 0}
				<p class="estado-texto">
					No hay imágenes para «{terminoBuscado}». Prueba con otra palabra.
				</p>
			{:else if !yaBusco}
				<p class="ayuda">
					Escribe una palabra para buscar fotografías e ilustraciones listas para tu actividad.
				</p>
			{:else}
				<div class="rejilla-resultados">
					{#each resultados as imagen, indice (`${imagen.webformatURL}-${indice}`)}
						<button
							type="button"
							class="resultado"
							onclick={() => seleccionarImagen(imagen.webformatURL)}
							aria-label={descripcionImagen(imagen)}
						>
							<img
								src={imagen.previewURL}
								alt={imagen.tags?.trim() || 'Imagen de resultado'}
								loading="lazy"
							/>
						</button>
					{/each}
				</div>
			{/if}
		</div>

		<p class="ayuda atribucion">Búsqueda de imágenes con Pixabay y Pexels.</p>
	</div>
</Ventana>

<style>
	.buscador {
		display: grid;
		gap: var(--e-5);
	}

	.fila-busqueda {
		display: flex;
		flex-wrap: wrap;
		gap: var(--e-3);
	}

	.fila-busqueda .entrada {
		flex: 1 1 200px;
	}

	.zona-resultados {
		min-height: 14rem;
		max-height: 50vh;
		overflow-y: auto;
	}

	.estado-error {
		display: grid;
		justify-items: start;
		gap: var(--e-3);
		padding-block: var(--e-4);
	}

	.estado-texto {
		padding-block: var(--e-4);
	}

	.rejilla-resultados {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(128px, 1fr));
		gap: var(--e-3);
	}

	.resultado {
		display: block;
		width: 100%;
		aspect-ratio: 1;
		padding: 0;
		border: 2px solid var(--linea);
		border-radius: var(--radio);
		background: var(--papel);
		overflow: hidden;
		cursor: pointer;
	}

	.resultado:hover {
		border-color: var(--boligrafo);
	}

	.resultado img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.atribucion {
		padding-top: var(--e-3);
		border-top: 1px solid var(--linea);
	}

	@media (max-width: 480px) {
		.buscador {
			gap: var(--e-4);
		}

		.fila-busqueda {
			flex-wrap: nowrap;
			gap: var(--e-2);
		}

		.fila-busqueda .entrada {
			flex: 1 1 0;
			min-width: 0;
		}

		.fila-busqueda .boton {
			padding-inline: var(--e-4);
		}

		.zona-resultados {
			max-height: none;
		}

		.rejilla-resultados {
			grid-template-columns: repeat(auto-fill, minmax(92px, 1fr));
			gap: var(--e-2);
		}
	}
</style>
