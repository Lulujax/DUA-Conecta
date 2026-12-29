<script lang="ts">
	import Heart from '@lucide/svelte/icons/heart';
	import { obtenerMiniatura } from '$lib/plantillas/miniatura';
	import type { Plantilla } from '$lib/plantillas/catalogo';

	let {
		plantilla,
		esFavorita = false,
		ocupada = false,
		alAlternarFavorita
	} = $props<{
		plantilla: Plantilla;
		esFavorita?: boolean;
		ocupada?: boolean;
		alAlternarFavorita?: (plantilla: Plantilla) => void;
	}>();

	let miniatura = $derived(obtenerMiniatura(plantilla.thumbnail_url));
	let etiquetaFavorita = $derived(
		esFavorita
			? `Quitar ${plantilla.name} de favoritas`
			: `Guardar ${plantilla.name} en favoritas`
	);

	function manejarFavorita(): void {
		alAlternarFavorita?.(plantilla);
	}
</script>

<article class="tarjeta-plantilla">
	<a href="/editor/{plantilla.id}" class="enlace-plantilla">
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

	{#if alAlternarFavorita}
		<button
			type="button"
			class="boton-favorita"
			class:activa={esFavorita}
			aria-pressed={esFavorita}
			aria-label={etiquetaFavorita}
			title={esFavorita ? 'Quitar de favoritas' : 'Guardar en favoritas'}
			disabled={ocupada}
			onclick={manejarFavorita}
		>
			<Heart size={20} fill={esFavorita ? 'currentColor' : 'none'} aria-hidden="true" />
		</button>
	{/if}
</article>

<style>
	.tarjeta-plantilla {
		position: relative;
	}

	.enlace-plantilla {
		display: block;
		color: var(--tinta);
		text-decoration: none;
	}

	.vista {
		aspect-ratio: 520 / 736;
		overflow: hidden;
		background: var(--hoja);
	}

	.enlace-plantilla:hover .vista {
		border-color: var(--boligrafo);
	}

	.enlace-plantilla:hover h3 {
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

	.boton-favorita {
		position: absolute;
		top: var(--e-2);
		right: var(--e-2);
		display: inline-grid;
		place-items: center;
		width: 44px;
		height: 44px;
		padding: 0;
		border: 1px solid var(--linea);
		border-radius: var(--radio-boton);
		background: var(--hoja);
		color: var(--tinta-suave);
		box-shadow: var(--sombra-hoja);
		cursor: pointer;
		transition: border-color 120ms, background-color 120ms, color 120ms;
	}

	.boton-favorita:hover:not(:disabled) {
		border-color: var(--margen);
		background: var(--margen-claro);
		color: var(--margen);
	}

	.boton-favorita.activa {
		border-color: var(--margen);
		background: var(--margen-claro);
		color: var(--margen);
	}

	.boton-favorita:disabled {
		opacity: 0.65;
		cursor: wait;
	}
</style>
