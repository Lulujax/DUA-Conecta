<script lang="ts">
	import { onMount } from 'svelte';
	import FilePlus from '@lucide/svelte/icons/file-plus';
	import Heart from '@lucide/svelte/icons/heart';
	import { api } from '$lib/api';
	import TarjetaPlantilla from '$lib/components/panel/TarjetaPlantilla.svelte';
	import {
		CATEGORIAS_PLANTILLAS,
		TODAS_LAS_CATEGORIAS,
		type Plantilla
	} from '$lib/plantillas/catalogo';
	import { crearClienteFavoritasApi } from '$lib/plantillas/clienteFavoritas';
	import { crearEstadoFavoritas } from '$lib/plantillas/favoritas.svelte';
	import { crearListadoPlantillas } from '$lib/plantillas/listado.svelte';
	import { toast } from '$lib/stores/toast.svelte';

	const ESPERA_AL_ESCRIBIR_MS = 300;

	const listado = crearListadoPlantillas((ruta) => api.get(ruta));
	const favoritas = crearEstadoFavoritas(crearClienteFavoritasApi());

	let categoria = $state<string>(TODAS_LAS_CATEGORIAS);
	let busqueda = $state('');
	let soloFavoritas = $state(false);
	let espera: ReturnType<typeof setTimeout> | undefined;

	let sinOtrosFiltros = $derived(
		categoria === TODAS_LAS_CATEGORIAS && busqueda.trim().length === 0
	);

	function buscar(): void {
		clearTimeout(espera);
		listado.buscar({ categoria, busqueda, soloFavoritas });
	}

	function buscarAlTerminarDeEscribir(): void {
		clearTimeout(espera);
		espera = setTimeout(buscar, ESPERA_AL_ESCRIBIR_MS);
	}

	function elegirCategoria(nueva: string): void {
		categoria = nueva;
		buscar();
	}

	function alternarSoloFavoritas(): void {
		soloFavoritas = !soloFavoritas;
		buscar();
	}

	function quitarFiltros(): void {
		busqueda = '';
		categoria = TODAS_LAS_CATEGORIAS;
		soloFavoritas = false;
		buscar();
	}

	async function alternarFavorita(plantilla: Plantilla): Promise<void> {
		const seQuitaDeVistaFavoritas = soloFavoritas && favoritas.esFavorita(plantilla.id);
		const restaurar = seQuitaDeVistaFavoritas ? listado.quitar(plantilla.id) : null;

		const resultado = await favoritas.alternar(plantilla.id);
		if (!resultado.ok && !resultado.ocupada) {
			restaurar?.();
			toast.error(resultado.error || 'No se pudo actualizar tus plantillas favoritas.');
		}
	}

	onMount(() => {
		favoritas.cargar();
		buscar();
		return () => clearTimeout(espera);
	});
</script>

<svelte:head>
	<title>Plantillas - DUA-Conecta</title>
</svelte:head>

<main class="contenedor pagina-plantillas">
	<header class="encabezado">
		<div>
			<h1>Plantillas</h1>
			<p class="ayuda">Elige una plantilla para abrirla en el editor y adaptarla a tu aula.</p>
		</div>
		<a href="/editor/blanco" class="boton">
			<FilePlus size={18} aria-hidden="true" />
			<span>Empezar en blanco</span>
		</a>
	</header>

	<section class="controles" aria-label="Filtrar plantillas">
		<div class="campo buscador">
			<label for="buscar-plantillas">Buscar plantilla</label>
			<input
				id="buscar-plantillas"
				class="entrada"
				type="search"
				maxlength="100"
				bind:value={busqueda}
				oninput={buscarAlTerminarDeEscribir}
				placeholder="Escribe un nombre o tema"
				autocomplete="off"
			/>
		</div>

		<div class="barra-filtros">
			<div class="filtros tira-filtros" role="group" aria-label="Área de la plantilla">
				{#each CATEGORIAS_PLANTILLAS as opcion (opcion)}
					<button
						type="button"
						class="filtro"
						aria-pressed={categoria === opcion}
						onclick={() => elegirCategoria(opcion)}
					>
						{opcion}
					</button>
				{/each}
			</div>

			<button
				type="button"
				class="filtro filtro-favoritas"
				aria-pressed={soloFavoritas}
				onclick={alternarSoloFavoritas}
			>
				<Heart size={18} fill={soloFavoritas ? 'currentColor' : 'none'} aria-hidden="true" />
				<span>Mis favoritas</span>
			</button>
		</div>

		{#if !listado.cargando && !listado.error}
			<p class="ayuda" aria-live="polite">
				Mostrando {listado.plantillas.length} de {listado.total} plantillas
			</p>
		{/if}
	</section>

	{#if listado.cargando}
		<p class="cargando" role="status">Cargando plantillas…</p>
	{:else if listado.error}
		<div class="estado estado-error" role="alert">
			<p class="mensaje-error">{listado.error}</p>
			<button type="button" class="boton boton-secundario" onclick={buscar}>
				Reintentar
			</button>
		</div>
	{:else if listado.plantillas.length === 0}
		<div class="estado">
			{#if soloFavoritas && sinOtrosFiltros}
				<h2>Todavía no tienes plantillas favoritas</h2>
				<p class="ayuda">Toca el corazón en las plantillas que más usas para tenerlas siempre a mano aquí.</p>
				<button type="button" class="boton boton-secundario" onclick={quitarFiltros}>
					Ver todas las plantillas
				</button>
			{:else if soloFavoritas}
				<h2>No hay favoritas que coincidan</h2>
				<p class="ayuda">Prueba con otra palabra, cambia el área o mira todas las plantillas.</p>
				<button type="button" class="boton boton-secundario" onclick={quitarFiltros}>
					Quitar filtros
				</button>
			{:else}
				<h2>No encontramos plantillas</h2>
				<p class="ayuda">Prueba con otra palabra o cambia el área seleccionada.</p>
				<button type="button" class="boton boton-secundario" onclick={quitarFiltros}>
					Quitar filtros
				</button>
			{/if}
		</div>
	{:else}
		<div class="rejilla-plantillas">
			{#each listado.plantillas as plantilla (plantilla.id)}
				<TarjetaPlantilla
					{plantilla}
					esFavorita={favoritas.esFavorita(plantilla.id)}
					ocupada={favoritas.estaEnCurso(plantilla.id)}
					alAlternarFavorita={alternarFavorita}
				/>
			{/each}
		</div>
		{#if listado.hayMas}
			<div class="siguientes">
				{#if listado.errorAlAmpliar}
					<p class="mensaje-error" role="alert">{listado.errorAlAmpliar}</p>
				{/if}
				<button
					type="button"
					class="boton boton-secundario"
					disabled={listado.ampliando}
					onclick={() => listado.ampliar()}
				>
					{listado.ampliando ? 'Cargando…' : listado.errorAlAmpliar ? 'Reintentar' : 'Ver más plantillas'}
				</button>
			</div>
		{/if}
	{/if}
</main>

<style>
	.pagina-plantillas {
		padding-block: var(--e-6) var(--e-8);
	}

	.encabezado {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--e-4);
		padding-bottom: var(--e-5);
	}

	.encabezado .ayuda {
		margin-top: var(--e-2);
		font-size: var(--t-base);
	}

	.controles {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--e-4);
		padding-block: var(--e-5);
		border-block: 1px solid var(--linea);
		margin-bottom: var(--e-6);
	}

	.buscador {
		max-width: 30rem;
	}

	.barra-filtros {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--e-3);
	}

	.filtros {
		display: flex;
		flex-wrap: wrap;
		gap: var(--e-2);
	}

	.filtro-favoritas {
		display: inline-flex;
		align-items: center;
		gap: var(--e-2);
	}

	.filtro-favoritas[aria-pressed='true'] {
		border-color: var(--margen);
		background: var(--margen-claro);
		color: var(--tinta);
	}

	.filtro-favoritas[aria-pressed='true'] :global(svg) {
		color: var(--margen);
	}

	.rejilla-plantillas {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: var(--e-6) var(--e-5);
	}

	.siguientes {
		display: grid;
		justify-items: center;
		gap: var(--e-3);
		margin-top: var(--e-7);
	}

	.estado {
		display: grid;
		justify-items: start;
		gap: var(--e-3);
		padding: var(--e-5);
		border: 1px solid var(--linea);
		border-radius: var(--radio);
		background: var(--hoja);
	}

	.estado-error {
		border-radius: var(--radio);
		background: var(--margen-claro);
	}

	@media (max-width: 960px) {
		.rejilla-plantillas {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: var(--e-5) var(--e-4);
		}
	}

	@media (max-width: 480px) {
		.rejilla-plantillas {
			gap: var(--e-5) var(--e-3);
		}
	}
</style>
