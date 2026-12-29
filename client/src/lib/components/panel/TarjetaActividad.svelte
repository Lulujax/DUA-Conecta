<script module lang="ts">
	export interface Actividad {
		id: number;
		name: string;
		template_id: string | number;
		preview_img?: string | null;
		thumbnail_url?: string | null;
		category?: string | null;
		updated_at?: string | null;
		created_at?: string | null;
	}
</script>

<script lang="ts">
	import Trash2 from '@lucide/svelte/icons/trash-2';
	import { obtenerMiniatura } from '$lib/plantillas/miniatura';

	let { actividad, alPedirBorrar } = $props<{
		actividad: Actividad;
		alPedirBorrar: (actividad: Actividad) => void;
	}>();

	let miniatura = $derived(actividad.preview_img || obtenerMiniatura(actividad.thumbnail_url));
	let enlaceAbrir = $derived(
		`/editor/${actividad.template_id}?activityId=${actividad.id}&name=${encodeURIComponent(actividad.name)}`
	);

	function formatearFecha(valor: string | null | undefined): string {
		if (!valor) return '';
		const fecha = new Date(valor);
		if (Number.isNaN(fecha.getTime())) return '';
		return fecha.toLocaleDateString('es-VE', {
			day: 'numeric',
			month: 'short',
			year: 'numeric'
		});
	}

	let fechaTexto = $derived(formatearFecha(actividad.updated_at || actividad.created_at));
</script>

<article class="tarjeta-actividad">
	<a href={enlaceAbrir} class="enlace-miniatura" aria-label="Abrir {actividad.name}">
		<div class="hoja vista">
			{#if miniatura}
				<img src={miniatura} alt="" width="520" height="736" loading="lazy" />
			{:else}
				<span class="sin-miniatura">{actividad.name}</span>
			{/if}
		</div>
	</a>

	<div class="datos">
		<h3>{actividad.name}</h3>
		{#if fechaTexto}
			<p class="fecha">{fechaTexto}</p>
		{/if}
	</div>

	<div class="acciones">
		<a href={enlaceAbrir} class="boton">
			Abrir<span class="solo-lectores"> {actividad.name}</span>
		</a>
		<button
			type="button"
			class="boton boton-peligro"
			onclick={() => alPedirBorrar(actividad)}
		>
			<Trash2 size={18} aria-hidden="true" />
			<span>Borrar<span class="solo-lectores"> {actividad.name}</span></span>
		</button>
	</div>
</article>

<style>
	.tarjeta-actividad {
		display: flex;
		flex-direction: column;
		gap: var(--e-3);
	}

	.enlace-miniatura {
		display: block;
		text-decoration: none;
	}

	.vista {
		aspect-ratio: 520 / 736;
		overflow: hidden;
		background: var(--hoja);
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

	.datos {
		display: grid;
		gap: var(--e-1);
	}

	h3 {
		font-size: var(--t-base);
		overflow-wrap: anywhere;
	}

	.fecha {
		color: var(--tinta-suave);
		font-size: var(--t-menor);
	}

	.acciones {
		display: flex;
		flex-wrap: wrap;
		gap: var(--e-2);
		margin-top: auto;
	}

	.acciones .boton {
		flex: 1 1 auto;
		padding-inline: var(--e-3);
	}
</style>
