<script lang="ts">
	import { page } from '$app/state';
	import TemplateEditor from '$lib/components/TemplateEditor.svelte';
	import Loader from '$lib/components/ui/Loader.svelte';
	import { cargarActividad, type ActividadCargada } from '$lib/editor/cargarActividad';

	let actividad = $state.raw<ActividadCargada | null>(null);
	let mensaje = $state('');
	let turno = 0;

	const plantillaId = $derived(page.params.templateId ?? '');
	const actividadId = $derived(page.url.searchParams.get('activityId'));

	async function cargar(plantilla: string, idActividad: string | null) {
		const turnoActual = ++turno;
		actividad = null;
		mensaje = '';
		const resultado = await cargarActividad(plantilla, idActividad);
		if (turnoActual !== turno) return;
		if (resultado.ok) actividad = resultado.actividad;
		else mensaje = resultado.mensaje;
	}

	$effect(() => {
		cargar(plantillaId, actividadId);
	});
</script>

<svelte:head>
	<title>{actividad?.nombre ?? 'Editor'} - DUA-Conecta</title>
</svelte:head>

{#if actividad}
	{#key actividad}
		<TemplateEditor {plantillaId} elementos={actividad.elementos} nombre={actividad.nombre} actividadId={actividad.actividadId} />
	{/key}
{:else if mensaje}
	<main class="contenedor">
		<h1>No se pudo abrir la actividad</h1>
		<p>{mensaje}</p>
		<div>
			<button class="boton" onclick={() => cargar(plantillaId, actividadId)}>Reintentar</button>
			<a class="boton boton-secundario" href="/dashboard/plantillas">Volver a las plantillas</a>
		</div>
	</main>
{:else}
	<Loader />
{/if}

<style>
	main {
		display: grid;
		gap: var(--e-4);
		padding-block: var(--e-8);
	}

	div {
		display: flex;
		flex-wrap: wrap;
		gap: var(--e-3);
	}
</style>
