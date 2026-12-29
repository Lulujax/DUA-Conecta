<script module lang="ts">
	let contadorVentanasFrase = 0;
</script>

<script lang="ts">
	import { tick } from 'svelte';
	import Ban from '@lucide/svelte/icons/ban';
	import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
	import Search from '@lucide/svelte/icons/search';
	import X from '@lucide/svelte/icons/x';
	import Ventana from '$lib/components/ui/Ventana.svelte';
	import { CREDITO_PICTOGRAMAS } from '$lib/editor/creditoPictogramas';
	import { editorStore } from '$lib/editor/editor.store.svelte';
	import {
		MAXIMO_PALABRAS_FRASE,
		crearFilaPictogramas,
		separarFrase,
		type CasillaPictograma,
		type PalabraFrase
	} from '$lib/editor/frasePictogramas';
	import {
		LIMITE_CONCURRENCIA_FRASE,
		buscarPictogramas,
		mapearConLimite,
		type PictogramaResultado,
		type ResultadoBusquedaPictogramas
	} from '$lib/editor/pictogramas';

	interface CasillaPrevia {
		texto: string;
		buscar: string | null;
		opciones: PictogramaResultado[];
		elegido: PictogramaResultado | null;
		sinResultados: boolean;
		fallo: boolean;
	}

	let {
		abierta = false,
		alCerrar,
		alAgregar = undefined
	} = $props<{
		abierta: boolean;
		alCerrar: () => void;
		alAgregar?: () => void;
	}>();

	const idCampo = `ventana-frase-${++contadorVentanasFrase}`;
	const LIMITE_OPCIONES_PALABRA = 12;

	let frase = $state('');
	let errorFrase = $state('');
	let avisoError = $state('');
	let cargando = $state(false);
	let casillas = $state<CasillaPrevia[]>([]);
	let indiceEditando = $state<number | null>(null);
	let credito = $state(CREDITO_PICTOGRAMAS);
	let campoFrase: HTMLInputElement | null = $state(null);

	let secuenciaBusqueda = 0;

	const casillaActiva = $derived(
		indiceEditando !== null && indiceEditando >= 0 && indiceEditando < casillas.length
			? casillas[indiceEditando]
			: null
	);
	const tieneAlgunDibujo = $derived(casillas.some((casilla) => casilla.elegido !== null));

	$effect(() => {
		if (abierta) {
			limpiarEstado();
			tick().then(() => {
				campoFrase?.focus();
			});
		}
	});

	function limpiarEstado(): void {
		secuenciaBusqueda += 1;
		frase = '';
		errorFrase = '';
		avisoError = '';
		cargando = false;
		casillas = [];
		indiceEditando = null;
		credito = CREDITO_PICTOGRAMAS;
	}

	function cerrar(): void {
		secuenciaBusqueda += 1;
		alCerrar();
	}

	async function buscarDibujos(): Promise<void> {
		errorFrase = '';
		avisoError = '';
		indiceEditando = null;

		let palabras: PalabraFrase[];
		try {
			palabras = separarFrase(frase);
		} catch (error) {
			errorFrase = error instanceof Error ? error.message : 'Escribe una frase válida.';
			casillas = [];
			campoFrase?.focus();
			return;
		}

		const idActual = ++secuenciaBusqueda;
		cargando = true;

		const terminosUnicos = Array.from(
			new Set(
				palabras
					.map((palabra) => palabra.buscar)
					.filter((termino): termino is string => termino !== null)
			)
		);

		const respuestas = await mapearConLimite(
			terminosUnicos,
			LIMITE_CONCURRENCIA_FRASE,
			(termino) => buscarPictogramas(termino, LIMITE_OPCIONES_PALABRA)
		);

		if (idActual !== secuenciaBusqueda) {
			return;
		}

		const porTermino = new Map<string, ResultadoBusquedaPictogramas>();
		let huboError = false;
		for (let i = 0; i < terminosUnicos.length; i++) {
			const res = respuestas[i];
			porTermino.set(terminosUnicos[i], res);
			if (res.error) {
				huboError = true;
			} else if (res.credito) {
				credito = res.credito;
			}
		}

		casillas = palabras.map((palabra) => {
			if (palabra.buscar === null) {
				return {
					texto: palabra.texto,
					buscar: null,
					opciones: [],
					elegido: null,
					sinResultados: false,
					fallo: false
				};
			}
			const res = porTermino.get(palabra.buscar);
			if (!res || res.error) {
				return {
					texto: palabra.texto,
					buscar: palabra.buscar,
					opciones: [],
					elegido: null,
					sinResultados: false,
					fallo: true
				};
			}
			return {
				texto: palabra.texto,
				buscar: palabra.buscar,
				opciones: res.pictogramas,
				elegido: res.pictogramas[0] ?? null,
				sinResultados: res.pictogramas.length === 0,
				fallo: false
			};
		});

		if (huboError) {
			avisoError =
				'No se pudieron cargar dibujos para algunas palabras. Puedes reintentar o agregar la frase así.';
		}

		cargando = false;
	}

	function manejarEnvio(evento: SubmitEvent): void {
		evento.preventDefault();
		buscarDibujos();
	}

	function elegirOpcion(indice: number, opcion: PictogramaResultado | null): void {
		casillas = casillas.map((casilla, i) =>
			i === indice ? { ...casilla, elegido: opcion } : casilla
		);
	}

	function agregarAHoja(): void {
		if (casillas.length === 0 || cargando) {
			return;
		}
		const paraHoja: CasillaPictograma[] = casillas.map((casilla) => ({
			texto: casilla.texto,
			pictograma: casilla.elegido
				? { id: casilla.elegido.id, url: casilla.elegido.url }
				: null
		}));
		const agregado = editorStore.addElements((capa) => crearFilaPictogramas(paraHoja, capa));
		if (agregado) {
			cerrar();
			alAgregar?.();
		}
	}
</script>

<Ventana {abierta} titulo="Frase con pictogramas" alCerrar={cerrar} ancho="44rem">
	<div class="contenedor-frase">
		<form class="formulario-frase" onsubmit={manejarEnvio} novalidate>
			<div class="campo">
				<label for={idCampo}>Frase</label>
				<div class="fila-entrada">
					<input
						bind:this={campoFrase}
						id={idCampo}
						class="entrada"
						type="text"
						bind:value={frase}
						placeholder="Ej.: Me lavo las manos"
						autocomplete="off"
						aria-invalid={errorFrase ? 'true' : undefined}
						aria-describedby={errorFrase ? `${idCampo}-error` : `${idCampo}-ayuda`}
					/>
					<button type="submit" class="boton" disabled={cargando}>
						<Search size={18} aria-hidden="true" />
						<span>{cargando ? 'Buscando…' : 'Ver dibujos'}</span>
					</button>
				</div>
				<p id="{idCampo}-ayuda" class="ayuda">
					Hasta {MAXIMO_PALABRAS_FRASE} palabras. Las palabras cortas como «el», «de» o «y» quedan solo con texto.
				</p>
				{#if errorFrase}
					<p id="{idCampo}-error" class="mensaje-error" role="alert">{errorFrase}</p>
				{/if}
			</div>
		</form>

		{#if cargando}
			<p class="estado-cargando" role="status">Buscando dibujos para la frase…</p>
		{:else if casillas.length > 0}
			{#if avisoError}
				<div class="aviso-error" role="alert">
					<p class="mensaje-error">{avisoError}</p>
					<button type="button" class="boton boton-secundario" onclick={buscarDibujos}>
						<RotateCcw size={16} aria-hidden="true" />
						<span>Reintentar</span>
					</button>
				</div>
			{/if}

			<div class="vista-previa">
				<p class="ayuda">Toca una casilla para cambiar su dibujo o dejarla sin dibujo.</p>
				<div class="fila-casillas" role="group" aria-label="Vista previa de la frase">
					{#each casillas as casilla, indice (`${indice}-${casilla.texto}`)}
						<button
							type="button"
							class="casilla"
							aria-pressed={indiceEditando === indice}
							aria-label="Cambiar dibujo de {casilla.texto}"
							onclick={() => (indiceEditando = indiceEditando === indice ? null : indice)}
						>
							<span class="cuadro-dibujo" class:vacio={casilla.elegido === null}>
								{#if casilla.elegido}
									<img src={casilla.elegido.url} alt="" />
								{:else}
									<span class="texto-sin-dibujo">Sin dibujo</span>
								{/if}
							</span>
							<span class="palabra-casilla">{casilla.texto}</span>
						</button>
					{/each}
				</div>
			</div>

			{#if casillaActiva !== null && indiceEditando !== null}
				{@const indiceActivo = indiceEditando}
				<div class="selector-dibujo" role="region" aria-label="Opciones para {casillaActiva.texto}">
					<div class="encabezado-selector">
						<h3>Dibujo para «{casillaActiva.texto}»</h3>
						<button
							type="button"
							class="boton-icono"
							onclick={() => (indiceEditando = null)}
							aria-label="Cerrar opciones de dibujo"
							title="Cerrar opciones"
						>
							<X size={18} aria-hidden="true" />
						</button>
					</div>

					{#if casillaActiva.buscar === null}
						<p class="ayuda">Esta palabra corta se muestra solo con texto.</p>
					{:else if casillaActiva.fallo}
						<p class="mensaje-error">No se pudieron cargar dibujos para esta palabra.</p>
					{:else if casillaActiva.sinResultados}
						<p class="ayuda">No se encontraron dibujos para esta palabra. Quedará solo con texto.</p>
					{:else}
						<div class="opciones-dibujo">
							<button
								type="button"
								class="opcion-sin-dibujo"
								aria-pressed={casillaActiva.elegido === null}
								onclick={() => elegirOpcion(indiceActivo, null)}
							>
								<Ban size={20} aria-hidden="true" />
								<span>Sin dibujo</span>
							</button>
							{#each casillaActiva.opciones as opcion (opcion.id)}
								<button
									type="button"
									class="opcion-pictograma"
									aria-pressed={casillaActiva.elegido?.id === opcion.id}
									aria-label="Usar dibujo {opcion.palabra}"
									onclick={() => elegirOpcion(indiceActivo, opcion)}
								>
									<img src={opcion.url} alt={opcion.palabra} loading="lazy" />
								</button>
							{/each}
						</div>
					{/if}
				</div>
			{/if}

			{#if tieneAlgunDibujo}
				<p class="ayuda credito">{credito}</p>
			{/if}
		{/if}

		<div class="acciones">
			<button type="button" class="boton boton-secundario" onclick={cerrar}>Cancelar</button>
			<button
				type="button"
				class="boton"
				disabled={casillas.length === 0 || cargando}
				onclick={agregarAHoja}
			>
				Agregar a la hoja
			</button>
		</div>
	</div>
</Ventana>

<style>
	.contenedor-frase {
		display: grid;
		gap: var(--e-4);
	}

	.fila-entrada {
		display: flex;
		flex-wrap: wrap;
		gap: var(--e-2);
	}

	.fila-entrada .entrada {
		flex: 1 1 200px;
	}

	.estado-cargando {
		padding-block: var(--e-4);
		color: var(--tinta-suave);
	}

	.aviso-error {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--e-3);
		padding: var(--e-3);
		border: 1px solid var(--linea);
		border-radius: var(--radio);
		background: var(--papel);
	}

	.vista-previa {
		display: grid;
		gap: var(--e-3);
	}

	.fila-casillas {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(88px, 1fr));
		gap: var(--e-2);
	}

	.casilla {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--e-1);
		min-height: 44px;
		padding: var(--e-2);
		border: 2px solid var(--linea);
		border-radius: var(--radio);
		background: var(--hoja);
		cursor: pointer;
	}

	.casilla:hover {
		border-color: var(--boligrafo);
	}

	.casilla[aria-pressed='true'] {
		border-color: var(--boligrafo-fuerte);
		background: var(--boligrafo-claro);
	}

	.cuadro-dibujo {
		display: grid;
		place-items: center;
		width: 68px;
		height: 68px;
		padding: var(--e-1);
		border-radius: calc(var(--radio) - 4px);
		background: var(--text-on-primary);
		overflow: hidden;
	}

	.cuadro-dibujo.vacio {
		border: 1px dashed var(--tinta-suave);
		background: var(--papel);
	}

	.cuadro-dibujo img {
		width: 100%;
		height: 100%;
		object-fit: contain;
	}

	.texto-sin-dibujo {
		color: var(--tinta-suave);
		font-size: 0.75rem;
		line-height: 1.2;
		text-align: center;
	}

	.palabra-casilla {
		width: 100%;
		overflow: hidden;
		font-size: var(--t-menor);
		font-weight: 700;
		text-align: center;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.selector-dibujo {
		display: grid;
		gap: var(--e-3);
		padding: var(--e-3);
		border: 1px solid var(--linea);
		border-radius: var(--radio);
		background: var(--papel);
	}

	.encabezado-selector {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--e-2);
	}

	.encabezado-selector h3 {
		font-size: var(--t-base);
	}

	.opciones-dibujo {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(72px, 1fr));
		gap: var(--e-2);
	}

	.opcion-sin-dibujo,
	.opcion-pictograma {
		display: grid;
		place-items: center;
		min-height: 72px;
		padding: var(--e-1);
		border: 2px solid var(--linea);
		border-radius: var(--radio);
		cursor: pointer;
	}

	.opcion-sin-dibujo {
		align-content: center;
		gap: var(--e-1);
		background: var(--hoja);
		color: var(--tinta);
		font-size: 0.75rem;
		font-weight: 700;
		text-align: center;
	}

	.opcion-pictograma {
		background: var(--text-on-primary);
	}

	.opcion-pictograma img {
		width: 100%;
		height: 58px;
		object-fit: contain;
	}

	.opcion-sin-dibujo:hover,
	.opcion-pictograma:hover {
		border-color: var(--boligrafo);
	}

	.opcion-sin-dibujo[aria-pressed='true'],
	.opcion-pictograma[aria-pressed='true'] {
		border-color: var(--boligrafo-fuerte);
		box-shadow: 0 0 0 2px var(--boligrafo);
	}

	.credito {
		padding-top: var(--e-2);
		border-top: 1px solid var(--linea);
	}

	.acciones {
		display: flex;
		flex-wrap: wrap;
		justify-content: flex-end;
		gap: var(--e-3);
	}
</style>
