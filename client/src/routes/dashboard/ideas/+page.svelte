<script lang="ts">
	import FiltrosIdeas from '$lib/components/ideas/FiltrosIdeas.svelte';
	import TarjetaIdea from '$lib/components/ideas/TarjetaIdea.svelte';
	import { AREAS, CICLOS, IDEAS } from '$lib/ideas/catalogo';
	import { filtrarIdeas } from '$lib/ideas/filtrar';
	import type { DefinicionArea, DefinicionCiclo, FiltroArea, FiltroCiclo, Idea } from '$lib/ideas/tipos';

	interface GrupoArea {
		area: DefinicionArea;
		ideas: Idea[];
	}

	interface GrupoCiclo {
		ciclo: DefinicionCiclo;
		areas: GrupoArea[];
	}

	let ciclo = $state<FiltroCiclo>('todos');
	let area = $state<FiltroArea>('todos');
	let busqueda = $state('');

	let ideasFiltradas = $derived(
		filtrarIdeas(IDEAS, {
			ciclo,
			area,
			busqueda
		})
	);

	let grupos = $derived.by<GrupoCiclo[]>(() => {
		const resultado: GrupoCiclo[] = [];
		for (const cicloActual of CICLOS) {
			const ideasDelCiclo = ideasFiltradas.filter((idea) => idea.ciclo === cicloActual.id);
			if (ideasDelCiclo.length === 0) continue;

			const areasConIdeas: GrupoArea[] = [];
			for (const areaActual of AREAS) {
				const ideasDelArea = ideasDelCiclo.filter((idea) => idea.area === areaActual.id);
				if (ideasDelArea.length > 0) {
					areasConIdeas.push({ area: areaActual, ideas: ideasDelArea });
				}
			}

			if (areasConIdeas.length > 0) {
				resultado.push({ ciclo: cicloActual, areas: areasConIdeas });
			}
		}
		return resultado;
	});

	function limpiarFiltros(): void {
		ciclo = 'todos';
		area = 'todos';
		busqueda = '';
	}
</script>

<svelte:head>
	<title>Banco de ideas - DUA-Conecta</title>
</svelte:head>

<main class="contenedor pagina-ideas">
	<header class="encabezado">
		<h1>Banco de ideas</h1>
		<p class="ayuda">Estrategias y adaptaciones prácticas organizadas por ciclo y área.</p>
	</header>

	<FiltrosIdeas
		bind:ciclo
		bind:area
		bind:busqueda
		totalResultados={ideasFiltradas.length}
		totalCatalogo={IDEAS.length}
		alLimpiar={limpiarFiltros}
	/>

	{#if grupos.length === 0}
		<div class="estado hoja">
			<h2>No hay ideas que coincidan</h2>
			<p class="ayuda">Prueba con otra palabra o quita alguno de los filtros activos.</p>
			<button type="button" class="boton boton-secundario" onclick={limpiarFiltros}>
				Quitar filtros
			</button>
		</div>
	{:else}
		<div class="secciones">
			{#each grupos as grupoCiclo (grupoCiclo.ciclo.id)}
				<section class="ciclo">
					<h2>{grupoCiclo.ciclo.nombre} ({grupoCiclo.ciclo.grados})</h2>

					{#each grupoCiclo.areas as grupoArea (grupoArea.area.id)}
						<div class="grupo-area">
							<h3>{grupoArea.area.nombre}</h3>
							<div class="rejilla-ideas">
								{#each grupoArea.ideas as idea (idea.id)}
									<TarjetaIdea {idea} />
								{/each}
							</div>
						</div>
					{/each}
				</section>
			{/each}
		</div>
	{/if}
</main>

<style>
	.pagina-ideas {
		padding-block: var(--e-6) var(--e-8);
	}

	.encabezado {
		padding-bottom: var(--e-5);
	}

	.encabezado .ayuda {
		margin-top: var(--e-2);
		font-size: var(--t-base);
	}

	.secciones {
		display: grid;
		gap: var(--e-7);
		margin-top: var(--e-6);
	}

	.ciclo {
		display: grid;
		gap: var(--e-5);
	}

	.ciclo + .ciclo {
		padding-top: var(--e-6);
		border-top: 1px solid var(--linea);
	}

	.grupo-area {
		display: grid;
		gap: var(--e-4);
	}

	.grupo-area h3 {
		padding-left: var(--e-3);
		border-radius: var(--radio);
	}

	.rejilla-ideas {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--e-5);
	}

	.estado {
		display: grid;
		justify-items: start;
		gap: var(--e-3);
		margin-top: var(--e-6);
		padding: var(--e-5);
	}

	@media (max-width: 760px) {
		.rejilla-ideas {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
