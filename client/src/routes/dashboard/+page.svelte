<script lang="ts">
	import { onMount } from 'svelte';
	import FilePlus from '@lucide/svelte/icons/file-plus';
	import { api } from '$lib/api';
	import { insertarActividadAlInicio } from '$lib/compartidas/enlaces';
	import TarjetaActividad, {
		type Actividad
	} from '$lib/components/panel/TarjetaActividad.svelte';
	import TarjetaPlantilla from '$lib/components/panel/TarjetaPlantilla.svelte';
	import VentanaCompartir from '$lib/components/panel/VentanaCompartir.svelte';
	import ConfirmModal from '$lib/components/ui/ConfirmModal.svelte';
	import { registro } from '$lib/editor/registro';
	import { leerPaginaPlantillas, rutaPlantillas, type Plantilla } from '$lib/plantillas/catalogo';
	import { crearClienteFavoritasApi } from '$lib/plantillas/clienteFavoritas';
	import { crearEstadoFavoritas } from '$lib/plantillas/favoritas.svelte';
	import { user } from '$lib/stores/auth';
	import { toast } from '$lib/stores/toast.svelte';

	const LIMITE_ACTIVIDADES = 4;
	const LIMITE_PLANTILLAS = 8;

	const favoritas = crearEstadoFavoritas(crearClienteFavoritasApi());

	let actividades = $state<Actividad[]>([]);
	let plantillas = $state<Plantilla[]>([]);
	let cargandoActividades = $state(true);
	let cargandoPlantillas = $state(true);
	let errorActividades = $state('');
	let errorPlantillas = $state('');

	let actividadPorBorrar = $state<Actividad | null>(null);
	let actividadPorCompartir = $state<Actividad | null>(null);
	let borrando = $state(false);
	let duplicandoIds = $state<number[]>([]);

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

	async function duplicarActividad(actividad: Actividad): Promise<void> {
		if (duplicandoIds.includes(actividad.id)) return;
		duplicandoIds = [...duplicandoIds, actividad.id];

		try {
			const res = await api.post(`/api/activities/${actividad.id}/duplicar`, {});

			if (
				res.error ||
				!res.activity ||
				!Number.isInteger(res.activity.id) ||
				res.activity.id <= 0
			) {
				toast.error(res.error || 'No se pudo duplicar la actividad.');
				registro.aviso('actividad_duplicar_error', {
					actividadId: actividad.id,
					estado: res.status ?? 0
				});
				return;
			}

			const copia = res.activity as Actividad;
			actividades = insertarActividadAlInicio(actividades, copia);
			toast.success('Actividad duplicada.');
			registro.info('actividad_duplicada', {
				actividadOrigenId: actividad.id,
				actividadId: copia.id,
				estado: res.status ?? 201
			});
		} finally {
			duplicandoIds = duplicandoIds.filter((id) => id !== actividad.id);
		}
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

	async function alternarFavorita(plantilla: Plantilla): Promise<void> {
		const resultado = await favoritas.alternar(plantilla.id);
		if (!resultado.ok && !resultado.ocupada) {
			toast.error(resultado.error || 'No se pudo actualizar tus plantillas favoritas.');
		}
	}

	onMount(() => {
		cargarActividades();
		cargarPlantillas();
		favoritas.cargar();
	});
</script>

<svelte:head>
	<title>Inicio - DUA-Conecta</title>
</svelte:head>

<main class="contenedor inicio-panel">
	<header class="encabezado">
		<div>
			<h1>{primerNombre ? `Hola, ${primerNombre}` : 'Hola'}</h1>
			<p class="ayuda">Elige una plantilla para adaptar o continúa con tu trabajo guardado.</p>
		</div>
		<a href="/editor/blanco" class="boton">
			<FilePlus size={18} aria-hidden="true" />
			<span>Empezar en blanco</span>
		</a>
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
			<div class="rejilla rejilla-actividades">
				{#each actividadesRecientes as actividad (actividad.id)}
					<TarjetaActividad
						{actividad}
						duplicando={duplicandoIds.includes(actividad.id)}
						alDuplicar={duplicarActividad}
						alPedirCompartir={(item) => (actividadPorCompartir = item)}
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
					<TarjetaPlantilla
						{plantilla}
						esFavorita={favoritas.esFavorita(plantilla.id)}
						ocupada={favoritas.estaEnCurso(plantilla.id)}
						alAlternarFavorita={alternarFavorita}
					/>
				{/each}
			</div>
		{/if}
	</section>
</main>

<VentanaCompartir
	actividad={actividadPorCompartir}
	alCerrar={() => (actividadPorCompartir = null)}
/>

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
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--e-4);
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
			gap: var(--e-5) var(--e-3);
		}

		.rejilla-actividades {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
