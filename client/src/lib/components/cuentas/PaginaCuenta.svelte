<script lang="ts">
	import type { Snippet } from 'svelte';
	import Marca from '$lib/components/marca/Marca.svelte';
	import BotonTema from '$lib/components/ui/BotonTema.svelte';

	let {
		titulo,
		entrada = '',
		children,
		pie
	} = $props<{
		titulo: string;
		entrada?: string;
		children: Snippet;
		pie?: Snippet;
	}>();
</script>

<svelte:head>
	<title>{titulo} - DUA-Conecta</title>
</svelte:head>

<div class="pagina-cuenta">
	<header class="encabezado">
		<div class="contenedor barra">
			<Marca destino="/" />
			<BotonTema />
		</div>
	</header>

	<main class="contenedor contenido">
		<section class="hoja tarjeta-cuenta">
			<h1>{titulo}</h1>
			{#if entrada}
				<p class="entrada-texto">{entrada}</p>
			{/if}

			<div class="cuerpo">
				{@render children()}
			</div>

			{#if pie}
				<div class="pie">
					{@render pie()}
				</div>
			{/if}
		</section>
	</main>
</div>

<style>
	.barra {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.pagina-cuenta {
		min-height: 100dvh;
		display: flex;
		flex-direction: column;
	}

	.encabezado {
		border-bottom: 1px solid var(--linea);
		background: var(--hoja);
		padding-block: calc(var(--e-2) + env(safe-area-inset-top)) var(--e-2);
	}

	.contenido {
		padding-block: var(--e-7);
	}

	.tarjeta-cuenta {
		max-width: 32rem;
		margin-inline: auto;
		padding: var(--e-6) var(--e-6);
		border-radius: var(--radio-grande);
	}

	.entrada-texto {
		margin-top: var(--e-2);
		color: var(--tinta-suave);
	}

	.cuerpo {
		margin-top: var(--e-5);
	}

	.pie {
		margin-top: var(--e-6);
		padding-top: var(--e-4);
		border-top: 1px solid var(--linea);
	}

	@media (max-width: 480px) {
		.contenido {
			padding-block: var(--e-5);
		}

		.tarjeta-cuenta {
			padding: var(--e-5) var(--e-4);
		}
	}
</style>
