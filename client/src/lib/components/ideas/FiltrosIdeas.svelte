<script lang="ts">
	import { AREAS, CICLOS } from '$lib/ideas/catalogo';
	import type { FiltroArea, FiltroCiclo } from '$lib/ideas/tipos';

	let {
		ciclo = $bindable<FiltroCiclo>('todos'),
		area = $bindable<FiltroArea>('todos'),
		busqueda = $bindable(''),
		totalResultados,
		totalCatalogo,
		alLimpiar
	} = $props<{
		ciclo?: FiltroCiclo;
		area?: FiltroArea;
		busqueda?: string;
		totalResultados: number;
		totalCatalogo: number;
		alLimpiar: () => void;
	}>();

	let hayFiltrosActivos = $derived(
		ciclo !== 'todos' || area !== 'todos' || busqueda.trim().length > 0
	);
</script>

<section class="filtros-ideas" aria-label="Filtros del banco de ideas">
	<div class="campo buscador">
		<label for="buscar-ideas">Buscar por palabra, tema o necesidad</label>
		<input
			id="buscar-ideas"
			class="entrada"
			type="search"
			bind:value={busqueda}
			placeholder="Por ejemplo: rimas, TDAH, emociones, LEGO"
			autocomplete="off"
		/>
	</div>

	<div class="grupo-filtros">
		<span class="etiqueta-grupo" id="grupo-ciclo">Ciclo</span>
		<div class="botones-filtro tira-filtros" role="group" aria-labelledby="grupo-ciclo">
			<button
				type="button"
				class="filtro"
				aria-pressed={ciclo === 'todos'}
				onclick={() => (ciclo = 'todos')}
			>
				Todos los ciclos
			</button>
			{#each CICLOS as opcionCiclo (opcionCiclo.id)}
				<button
					type="button"
					class="filtro"
					aria-pressed={ciclo === opcionCiclo.id}
					onclick={() => (ciclo = opcionCiclo.id)}
				>
					{opcionCiclo.nombre} ({opcionCiclo.grados})
				</button>
			{/each}
		</div>
	</div>

	<div class="grupo-filtros">
		<span class="etiqueta-grupo" id="grupo-area">Área</span>
		<div class="botones-filtro tira-filtros" role="group" aria-labelledby="grupo-area">
			<button
				type="button"
				class="filtro"
				aria-pressed={area === 'todos'}
				onclick={() => (area = 'todos')}
			>
				Todas las áreas
			</button>
			{#each AREAS as opcionArea (opcionArea.id)}
				<button
					type="button"
					class="filtro"
					aria-pressed={area === opcionArea.id}
					onclick={() => (area = opcionArea.id)}
				>
					{opcionArea.nombre}
				</button>
			{/each}
		</div>
	</div>

	<div class="resumen">
		<p class="ayuda" aria-live="polite">
			Mostrando {totalResultados} de {totalCatalogo} ideas
		</p>
		{#if hayFiltrosActivos}
			<button type="button" class="boton boton-secundario" onclick={alLimpiar}>
				Quitar filtros
			</button>
		{/if}
	</div>
</section>

<style>
	.filtros-ideas {
		display: grid;
		gap: var(--e-4);
		padding-block: var(--e-5);
		border-block: 1px solid var(--linea);
	}

	.buscador {
		max-width: 34rem;
	}

	.grupo-filtros {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--e-2);
	}

	.etiqueta-grupo {
		font-weight: 700;
	}

	.botones-filtro {
		display: flex;
		flex-wrap: wrap;
		gap: var(--e-2);
	}

	.resumen {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--e-3);
	}
</style>
