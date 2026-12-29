<script lang="ts">
	import { onMount } from 'svelte';
	import { api } from '$lib/api';
	import TarjetaActividad, {
		type Actividad
	} from '$lib/components/panel/TarjetaActividad.svelte';
	import ConfirmModal from '$lib/components/ui/ConfirmModal.svelte';
	import { toast } from '$lib/stores/toast.svelte';

	let actividades = $state<Actividad[]>([]);
	let cargando = $state(true);
	let errorCarga = $state('');

	let actividadPorBorrar = $state<Actividad | null>(null);
	let borrando = $state(false);

	async function cargarActividades(): Promise<void> {
		cargando = true;
		errorCarga = '';
		const res = await api.get('/api/activities');
		cargando = false;

		if (res.error) {
			errorCarga = res.error;
			return;
		}
		actividades = Array.isArray(res.activities) ? (res.activities as Actividad[]) : [];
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
	});
</script>

<svelte:head>
	<title>Mis actividades - DUA-Conecta</title>
</svelte:head>

<main class="contenedor pagina-actividades">
	<header class="encabezado">
		<h1>Mis actividades</h1>
		<p class="ayuda">Aquí quedan guardadas las actividades que adaptaste para volver a abrirlas o imprimirlas.</p>
	</header>

	{#if cargando}
		<p class="cargando" role="status">Cargando tus actividades…</p>
	{:else if errorCarga}
		<div class="estado estado-error" role="alert">
			<p class="mensaje-error">{errorCarga}</p>
			<button type="button" class="boton boton-secundario" onclick={cargarActividades}>
				Reintentar
			</button>
		</div>
	{:else if actividades.length === 0}
		<div class="estado hoja">
			<h2>Todavía no tienes actividades guardadas</h2>
			<p>Elige una plantilla, adáptala a tu estudiante y guárdala para encontrarla aquí.</p>
			<a href="/dashboard/plantillas" class="boton">Explorar plantillas</a>
		</div>
	{:else}
		<div class="rejilla-actividades">
			{#each actividades as actividad (actividad.id)}
				<TarjetaActividad
					{actividad}
					alPedirBorrar={(item) => (actividadPorBorrar = item)}
				/>
			{/each}
		</div>
	{/if}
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
	.pagina-actividades {
		padding-block: var(--e-6) var(--e-8);
	}

	.encabezado {
		padding-bottom: var(--e-5);
		margin-bottom: var(--e-6);
		border-bottom: 1px solid var(--linea);
	}

	.encabezado .ayuda {
		margin-top: var(--e-2);
		font-size: var(--t-base);
	}

	.rejilla-actividades {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: var(--e-6) var(--e-5);
	}

	.estado {
		display: grid;
		justify-items: start;
		gap: var(--e-3);
		padding: var(--e-5);
	}

	.estado-error {
		border-radius: var(--radio);
		background: var(--margen-claro);
	}

	@media (max-width: 960px) {
		.rejilla-actividades {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: var(--e-5) var(--e-4);
		}
	}

	@media (max-width: 480px) {
		.rejilla-actividades {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
