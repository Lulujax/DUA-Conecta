<script lang="ts">
	import { page } from '$app/state';
	import EncabezadoSitio from '$lib/components/sitio/EncabezadoSitio.svelte';
	import PieSitio from '$lib/components/sitio/PieSitio.svelte';
	import { user } from '$lib/stores/auth';

	let esNoEncontrado = $derived(page.status === 404);
	let titulo = $derived(esNoEncontrado ? 'No encontramos esta página' : 'Ocurrió un problema');
	let detalle = $derived(
		esNoEncontrado
			? 'Es posible que el enlace haya cambiado o que la dirección esté escrita con un error.'
			: page.error?.message || 'No pudimos cargar esta página en este momento.'
	);
</script>

<svelte:head>
	<title>{titulo} - DUA-Conecta</title>
</svelte:head>

<EncabezadoSitio />
<main class="zona-error">
	<div class="contenedor">
		<section class="hoja tarjeta-error">
			<p class="codigo">Código {page.status}</p>
			<h1>{titulo}</h1>
			<p class="detalle">{detalle}</p>

			<div class="acciones">
				<a href="/" class="boton">Volver al inicio</a>
				{#if $user}
					<a href="/dashboard" class="boton boton-secundario">Ir a mi panel</a>
				{/if}
			</div>
		</section>
	</div>
</main>
<PieSitio />

<style>
	.zona-error {
		min-height: 60vh;
		padding-block: var(--e-7) var(--e-8);
	}

	.tarjeta-error {
		display: grid;
		justify-items: start;
		gap: var(--e-4);
		max-width: 38rem;
		padding: var(--e-6) var(--e-6);
		border-radius: var(--radio-grande);
	}

	.codigo {
		color: var(--tinta-suave);
		font-weight: 700;
	}

	.detalle {
		max-width: var(--ancho-lectura);
	}

	.acciones {
		display: flex;
		flex-wrap: wrap;
		gap: var(--e-3);
		margin-top: var(--e-2);
	}

	@media (max-width: 480px) {
		.tarjeta-error {
			padding: var(--e-5) var(--e-4);
		}
	}
</style>
