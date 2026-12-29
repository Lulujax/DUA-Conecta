<script lang="ts">
	import { onMount } from 'svelte';
	import { api } from '$lib/api';
	import TarjetaPlantilla from '$lib/components/panel/TarjetaPlantilla.svelte';
	import { CATEGORIAS_PLANTILLAS, TODAS_LAS_CATEGORIAS } from '$lib/plantillas/catalogo';
	import { crearListadoPlantillas } from '$lib/plantillas/listado.svelte';

	const ESPERA_AL_ESCRIBIR_MS = 300;

	const listado = crearListadoPlantillas((ruta) => api.get(ruta));

	let categoria = $state<string>(TODAS_LAS_CATEGORIAS);
	let busqueda = $state('');
	let espera: ReturnType<typeof setTimeout> | undefined;

	function buscar(): void {
		clearTimeout(espera);
		listado.buscar({ categoria, busqueda });
	}

	function buscarAlTerminarDeEscribir(): void {
		clearTimeout(espera);
		espera = setTimeout(buscar, ESPERA_AL_ESCRIBIR_MS);
	}

	function elegirCategoria(nueva: string): void {
		categoria = nueva;
		buscar();
	}

	function quitarFiltros(): void {
		busqueda = '';
		elegirCategoria(TODAS_LAS_CATEGORIAS);
	}

	onMount(() => {
		buscar();
		return () => clearTimeout(espera);
	});
</script>

<svelte:head>
	<title>Plantillas - DUA-Conecta</title>
</svelte:head>

<main class="contenedor pagina-plantillas">
	<header class="encabezado">
		<h1>Plantillas</h1>
		<p class="ayuda">Elige una plantilla para abrirla en el editor y adaptarla a tu aula.</p>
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

		<div class="filtros" role="group" aria-label="Área de la plantilla">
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
			<h2>No encontramos plantillas</h2>
			<p class="ayuda">Prueba con otra palabra o cambia el área seleccionada.</p>
			<button type="button" class="boton boton-secundario" onclick={quitarFiltros}>
				Quitar filtros
			</button>
		</div>
	{:else}
		<div class="rejilla-plantillas">
			{#each listado.plantillas as plantilla (plantilla.id)}
				<TarjetaPlantilla {plantilla} />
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
		padding-bottom: var(--e-5);
	}

	.encabezado .ayuda {
		margin-top: var(--e-2);
		font-size: var(--t-base);
	}

	.controles {
		display: grid;
		gap: var(--e-4);
		padding-block: var(--e-5);
		border-block: 1px solid var(--linea);
		margin-bottom: var(--e-6);
	}

	.buscador {
		max-width: 30rem;
	}

	.filtros {
		display: flex;
		flex-wrap: wrap;
		gap: var(--e-2);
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
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
