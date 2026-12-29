<script lang="ts">
	import { onMount } from 'svelte';
	import { api } from '$lib/api';
	import TarjetaActividad, {
		type Actividad
	} from '$lib/components/panel/TarjetaActividad.svelte';
	import TarjetaPlantilla from '$lib/components/panel/TarjetaPlantilla.svelte';
	import ConfirmModal from '$lib/components/ui/ConfirmModal.svelte';
	import { leerPaginaPlantillas, rutaPlantillas, type Plantilla } from '$lib/plantillas/catalogo';
	import { user } from '$lib/stores/auth';
	import { toast } from '$lib/stores/toast.svelte';

	const LIMITE_ACTIVIDADES = 4;
	const LIMITE_PLANTILLAS = 8;

	let actividades = $state<Actividad[]>([]);
	let plantillas = $state<Plantilla[]>([]);
	let cargandoActividades = $state(true);
	let cargandoPlantillas = $state(true);
	let errorActividades = $state('');
	let errorPlantillas = $state('');

	let actividadPorBorrar = $state<Actividad | null>(null);
	let borrando = $state(false);

	let primerNombre = $derived.by(() => {
		const nombreCompleto = $user?.name?.trim();
		if (!nombreCompleto) return '';
		return nombreCompleto.split(/\s+/)[0] ?? '';
	});

	let actividadesRecientes = $derived(actividades.slice(0, LIMITE_ACTIVIDADES));

	async function cargarActividades(): Promise<void> {
		cargandoActividades = true;
		errorActividades = '';
		const res = await api.get('/api/activities');
		cargandoActividades = false;

		if (res.error) {
			errorActividades = res.error;
			return;
		}
		actividades = Array.isArray(res.activities) ? (res.activities as Actividad[]) : [];
	}

	async function cargarPlantillas(): Promise<void> {
		cargandoPlantillas = true;
		errorPlantillas = '';
		const res = await api.get(rutaPlantillas({ limite: LIMITE_PLANTILLAS }));
		cargandoPlantillas = false;

		if (res.error) {
			errorPlantillas = res.error;
			return;
		}
		plantillas = leerPaginaPlantillas(res).plantillas;
	}

	async function confirmarBorrado(): Promise<void> {
		if (!actividadPorBorrar) return;
		const objetivo = actividadPorBorrar;
		borrando = true;
		const res = await api.delete(`/api/activities/${objetivo.id}`);
		borrando = false;

		if (res.error) {
			toast.error(res.error);
			return;
		}

		actividades = actividades.filter((item) => item.id !== objetivo.id);
		actividadPorBorrar = null;
		toast.success('Actividad borrada.');
	}

	onMount(() => {
		cargarActividades();
		cargarPlantillas();
	});
</script>

<svelte:head>
	<title>Inicio - DUA-Conecta</title>
</svelte:head>

<main class="contenedor inicio-panel">
	<header class="encabezado">
		<h1>{primerNombre ? `Hola, ${primerNombre}` : 'Hola'}</h1>
		<p class="ayuda">Elige una plantilla para adaptar o continúa con tu trabajo guardado.</p>
	</header>

	{#if cargandoActividades}
		<p class="cargando" role="status">Cargando tus actividades recientes…</p>
	{:else if errorActividades}
		<section class="bloque">
			<div class="encabezado-seccion">
				<h2>Sigue donde quedaste</h2>
			</div>
			<div class="estado-error" role="alert">
				<p class="mensaje-error">{errorActividades}</p>
				<button type="button" class="boton boton-secundario" onclick={cargarActividades}>
					Reintentar
				</button>
			</div>
		</section>
	{:else if actividadesRecientes.length > 0}
		<section class="bloque">
			<div class="encabezado-seccion">
				<h2>Sigue donde quedaste</h2>
				<a href="/dashboard/actividades" class="enlace-todos">Ver todas mis actividades</a>
			</div>
			<div class="rejilla">
				{#each actividadesRecientes as actividad (actividad.id)}
					<TarjetaActividad
						{actividad}
						alPedirBorrar={(item) => (actividadPorBorrar = item)}
					/>
				{/each}
			</div>
		</section>
	{/if}

	<section class="bloque">
		<div class="encabezado-seccion">
			<h2>Plantillas para empezar</h2>
			<a href="/dashboard/plantillas" class="enlace-todos">Ver todas las plantillas</a>
		</div>

		{#if cargandoPlantillas}
			<p class="cargando" role="status">Cargando plantillas…</p>
		{:else if errorPlantillas}
			<div class="estado-error" role="alert">
				<p class="mensaje-error">{errorPlantillas}</p>
				<button type="button" class="boton boton-secundario" onclick={cargarPlantillas}>
					Reintentar
				</button>
			</div>
		{:else if plantillas.length === 0}
			<p class="ayuda">Todavía no hay plantillas disponibles.</p>
		{:else}
			<div class="rejilla">
				{#each plantillas as plantilla (plantilla.id)}
					<TarjetaPlantilla {plantilla} />
				{/each}
			</div>
		{/if}
	</section>
</main>

<ConfirmModal
	isOpen={actividadPorBorrar !== null}
	title="Borrar actividad"
	message={actividadPorBorrar
		? `¿Quieres borrar «${actividadPorBorrar.name}»? Esta acción no se puede deshacer.`
		: ''}
	confirmLabel="Borrar actividad"
	onConfirm={confirmarBorrado}
	onCancel={() => (actividadPorBorrar = null)}
	isBusy={borrando}
/>

<style>
	.inicio-panel {
		padding-block: var(--e-6) var(--e-8);
	}

	.encabezado {
		padding-bottom: var(--e-5);
		border-bottom: 1px solid var(--linea);
	}

	.encabezado .ayuda {
		margin-top: var(--e-2);
		font-size: var(--t-base);
	}

	.bloque {
		padding-top: var(--e-6);
	}

	.bloque + .bloque {
		margin-top: var(--e-6);
		border-top: 1px solid var(--linea);
	}

	.encabezado-seccion {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--e-3);
		margin-bottom: var(--e-5);
	}

	.enlace-todos {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		font-weight: 700;
	}

	.rejilla {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: var(--e-6) var(--e-5);
	}

	.estado-error {
		display: grid;
		justify-items: start;
		gap: var(--e-3);
		padding: var(--e-4);
		border-radius: var(--radio);
		background: var(--margen-claro);
	}

	@media (max-width: 960px) {
		.rejilla {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: var(--e-5) var(--e-4);
		}
	}

	@media (max-width: 480px) {
		.rejilla {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
