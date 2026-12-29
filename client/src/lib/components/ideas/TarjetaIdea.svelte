<script lang="ts">
	import type { Idea } from '$lib/ideas/tipos';

	let { idea } = $props<{ idea: Idea }>();
</script>

<article class="hoja tarjeta-idea">
	<h4>{idea.titulo}</h4>
	<p><strong>Objetivo:</strong> {idea.objetivo}</p>
	<p><strong>Descripción:</strong> {idea.descripcion}</p>

	<details>
		<summary>Ver adaptaciones ({idea.adaptaciones.length})</summary>
		<ul>
			{#each idea.adaptaciones as adaptacion (adaptacion.perfil)}
				<li>
					<strong>{adaptacion.perfil}:</strong>
					{adaptacion.texto}
				</li>
			{/each}
		</ul>
	</details>
</article>

<style>
	.tarjeta-idea {
		display: flex;
		flex-direction: column;
		gap: var(--e-3);
		padding: var(--e-5);
	}

	h4 {
		font-size: var(--t-medio);
	}

	p {
		font-size: var(--t-base);
	}

	details {
		margin-top: auto;
		padding-top: var(--e-3);
		border-top: 1px solid var(--linea);
	}

	summary {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		color: var(--boligrafo);
		font-weight: 700;
		cursor: pointer;
	}

	summary:hover {
		color: var(--boligrafo-fuerte);
	}

	ul {
		display: grid;
		gap: var(--e-2);
		margin: var(--e-3) 0 0;
		padding-left: var(--e-5);
	}

	li {
		font-size: var(--t-menor);
		line-height: 1.5;
	}
</style>
