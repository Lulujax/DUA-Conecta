<script module lang="ts">
	export interface Actividad {
		id: number;
		name: string;
		template_id: string | number | null;
		preview_img?: string | null;
		thumbnail_url?: string | null;
		category?: string | null;
		updated_at?: string | null;
		created_at?: string | null;
	}
</script>

<script lang="ts">
	import Copy from '@lucide/svelte/icons/copy';
	import Share2 from '@lucide/svelte/icons/share-2';
	import Trash2 from '@lucide/svelte/icons/trash-2';
	import { rutaEditorActividad } from '$lib/compartidas/enlaces';
	import { obtenerMiniatura } from '$lib/plantillas/miniatura';

	let {
		actividad,
		duplicando = false,
		alDuplicar,
		alPedirCompartir,
		alPedirBorrar
	} = $props<{
		actividad: Actividad;
		duplicando?: boolean;
		alDuplicar: (actividad: Actividad) => void;
		alPedirCompartir: (actividad: Actividad) => void;
		alPedirBorrar: (actividad: Actividad) => void;
	}>();

	let miniatura = $derived(actividad.preview_img || obtenerMiniatura(actividad.thumbnail_url));
	let enlaceAbrir = $derived(
		`${rutaEditorActividad(actividad)}&name=${encodeURIComponent(actividad.name)}`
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
		<a href={enlaceAbrir} class="boton accion-principal">
			Abrir<span class="solo-lectores"> {actividad.name}</span>
		</a>
		<div class="acciones-secundarias">
			<button
				type="button"
				class="accion-discreta"
				disabled={duplicando}
				aria-busy={duplicando ? 'true' : undefined}
				onclick={() => alDuplicar(actividad)}
			>
				<Copy size={16} aria-hidden="true" />
				<span>{duplicando ? 'Copiando…' : 'Duplicar'}<span class="solo-lectores"> {actividad.name}</span></span>
			</button>
			<button
				type="button"
				class="accion-discreta"
				onclick={() => alPedirCompartir(actividad)}
			>
				<Share2 size={16} aria-hidden="true" />
				<span>Compartir<span class="solo-lectores"> {actividad.name}</span></span>
			</button>
			<button
				type="button"
				class="accion-discreta accion-peligro"
				onclick={() => alPedirBorrar(actividad)}
			>
				<Trash2 size={16} aria-hidden="true" />
				<span>Borrar<span class="solo-lectores"> {actividad.name}</span></span>
			</button>
		</div>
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
		display: grid;
		gap: var(--e-2);
		margin-top: auto;
	}

	.accion-principal {
		width: 100%;
		padding-inline: var(--e-4);
	}

	.acciones-secundarias {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--e-1);
	}

	.accion-discreta {
		display: inline-flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: var(--e-1);
		min-width: 0;
		min-height: 44px;
		padding: var(--e-1);
		border: 1px solid var(--linea);
		border-radius: var(--radio);
		background: var(--hoja);
		color: var(--tinta-suave);
		font-size: 0.78rem;
		font-weight: 700;
		line-height: 1.1;
		cursor: pointer;
		transition: background-color 120ms, border-color 120ms, color 120ms;
	}

	.accion-discreta:hover:not(:disabled) {
		border-color: var(--boligrafo);
		background: var(--boligrafo-claro);
		color: var(--boligrafo-fuerte);
	}

	.accion-discreta:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}

	.accion-peligro {
		color: var(--error);
	}

	.accion-peligro:hover:not(:disabled) {
		border-color: var(--error);
		background: var(--margen-claro);
		color: var(--error);
	}

	@media (max-width: 480px) {
		.tarjeta-actividad {
			display: grid;
			grid-template-columns: 104px minmax(0, 1fr);
			grid-template-rows: auto 1fr;
			column-gap: var(--e-3);
		}

		.enlace-miniatura {
			grid-row: 1 / 3;
		}

		.sin-miniatura {
			padding: var(--e-2);
			font-size: var(--t-menor);
		}
	}

	@media (max-width: 350px) {
		.tarjeta-actividad {
			grid-template-columns: 76px minmax(0, 1fr);
		}

		.accion-discreta {
			padding-inline: 0;
			font-size: 0.72rem;
		}
	}
</style>
