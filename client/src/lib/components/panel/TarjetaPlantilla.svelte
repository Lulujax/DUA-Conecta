<script lang="ts">
	import { obtenerMiniatura } from '$lib/plantillas/miniatura';
	import type { Plantilla } from '$lib/plantillas/catalogo';

	let { plantilla } = $props<{ plantilla: Plantilla }>();

	let miniatura = $derived(obtenerMiniatura(plantilla.thumbnail_url));
</script>

<a href="/editor/{plantilla.id}" class="tarjeta-plantilla">
	<div class="hoja vista">
		{#if miniatura}
			<img src={miniatura} alt="" width="520" height="736" loading="lazy" />
		{:else}
			<span class="sin-miniatura">{plantilla.name}</span>
		{/if}
	</div>
	<h3>{plantilla.name}</h3>
	{#if plantilla.category}
		<p class="area">{plantilla.category}</p>
	{/if}
</a>

<style>
	.tarjeta-plantilla {
		display: block;
		color: var(--tinta);
		text-decoration: none;
	}

	.vista {
		aspect-ratio: 520 / 736;
		overflow: hidden;
		background: var(--hoja);
	}

	.tarjeta-plantilla:hover .vista {
		border-color: var(--boligrafo);
	}

	.tarjeta-plantilla:hover h3 {
		color: var(--boligrafo-fuerte);
		text-decoration: underline;
		text-decoration-thickness: 2px;
	}

	img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: top;
	}

	.sin-miniatura {
		display: grid;
		place-items: center;
		width: 100%;
		height: 100%;
		padding: var(--e-4);
		color: var(--tinta-suave);
		font-family: var(--letra-titulo);
		font-weight: 700;
	}

	h3 {
		margin-top: var(--e-3);
		font-size: var(--t-base);
	}

	.area {
		margin-top: var(--e-1);
		color: var(--tinta-suave);
		font-size: var(--t-menor);
	}
</style>
