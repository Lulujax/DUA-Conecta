<script lang="ts">
	import type { Snippet } from 'svelte';
	import EncabezadoSitio from './EncabezadoSitio.svelte';
	import PieSitio from './PieSitio.svelte';

	let { titulo, entrada = '', children } = $props<{
		titulo: string;
		entrada?: string;
		children: Snippet;
	}>();
</script>

<svelte:head>
	<title>{titulo} - DUA-Conecta</title>
</svelte:head>

<EncabezadoSitio />
<main class="contenedor">
	<div class="lectura">
		<h1>{titulo}</h1>
		{#if entrada}<p class="entrada-texto">{entrada}</p>{/if}
		{@render children()}
	</div>
</main>
<PieSitio />

<style>
	main {
		min-height: 60vh;
		padding-block: var(--e-7) var(--e-8);
	}

	.lectura {
		max-width: var(--ancho-lectura);
	}

	.entrada-texto {
		margin-top: var(--e-3);
		margin-bottom: var(--e-6);
		color: var(--tinta-suave);
		font-size: var(--t-medio);
	}
</style>
