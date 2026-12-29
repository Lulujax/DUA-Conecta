<script module lang="ts">
	let contadorEnlaces = 0;
</script>

<script lang="ts">
	import Check from '@lucide/svelte/icons/check';
	import Copy from '@lucide/svelte/icons/copy';
	import Link2 from '@lucide/svelte/icons/link-2';
	import TriangleAlert from '@lucide/svelte/icons/triangle-alert';
	import { api } from '$lib/api';
	import { construirUrlCompartida, esCodigoCompartidoValido } from '$lib/compartidas/enlaces';
	import type { Actividad } from '$lib/components/panel/TarjetaActividad.svelte';
	import Ventana from '$lib/components/ui/Ventana.svelte';
	import { registro } from '$lib/editor/registro';
	import { toast } from '$lib/stores/toast.svelte';

	let { actividad, alCerrar } = $props<{
		actividad: Actividad | null;
		alCerrar: () => void;
	}>();

	const idCampoEnlace = `enlace-compartido-${++contadorEnlaces}`;

	let cargandoEstado = $state(false);
	let compartida = $state(false);
	let enlaceCreado = $state('');
	let creando = $state(false);
	let eliminando = $state(false);
	let copiado = $state(false);
	let errorEstado = $state('');
	let errorAccion = $state('');
	let avisoCopia = $state('');
	let campoEnlace: HTMLInputElement | null = $state(null);

	let turno = 0;
	let temporizadorCopia: ReturnType<typeof setTimeout> | undefined;

	function limpiarEstado(): void {
		cargandoEstado = false;
		compartida = false;
		enlaceCreado = '';
		creando = false;
		eliminando = false;
		copiado = false;
		errorEstado = '';
		errorAccion = '';
		avisoCopia = '';
		clearTimeout(temporizadorCopia);
	}

	async function cargarEstado(actividadId: number): Promise<void> {
		if (!Number.isInteger(actividadId) || actividadId <= 0) {
			throw new Error('El identificador de la actividad debe ser un número entero positivo.');
		}
		const miTurno = ++turno;
		cargandoEstado = true;
		compartida = false;
		enlaceCreado = '';
		errorEstado = '';
		errorAccion = '';
		avisoCopia = '';
		copiado = false;

		const res = await api.get(`/api/activities/${actividadId}/enlace`);
		if (miTurno !== turno) return;
		cargandoEstado = false;

		if (res.error) {
			errorEstado = res.error;
			registro.aviso('enlace_estado_error', { actividadId, estado: res.status ?? 0 });
			return;
		}
		compartida = Boolean(res.compartida);
	}

	$effect(() => {
		const objetivo = actividad;
		if (!objetivo) {
			turno += 1;
			limpiarEstado();
			return;
		}
		cargarEstado(objetivo.id);
		return () => {
			clearTimeout(temporizadorCopia);
		};
	});

	async function crearEnlace(): Promise<void> {
		if (!actividad || creando || eliminando) return;
		const miTurno = turno;
		const objetivoId = actividad.id;

		creando = true;
		errorAccion = '';
		avisoCopia = '';
		copiado = false;

		const res = await api.post(`/api/activities/${objetivoId}/enlace`, {});
		if (miTurno !== turno) return;
		creando = false;

		if (res.error || !esCodigoCompartidoValido(res.codigo)) {
			errorAccion = res.error || 'No se pudo crear el enlace compartido.';
			toast.error(errorAccion);
			registro.aviso('enlace_crear_error', { actividadId: objetivoId, estado: res.status ?? 0 });
			return;
		}

		enlaceCreado = construirUrlCompartida(window.location.origin, res.codigo);
		compartida = true;
		registro.info('enlace_creado', { actividadId: objetivoId, estado: res.status ?? 201 });
	}

	async function dejarDeCompartir(): Promise<void> {
		if (!actividad || creando || eliminando) return;
		const miTurno = turno;
		const objetivoId = actividad.id;

		eliminando = true;
		errorAccion = '';
		avisoCopia = '';
		copiado = false;

		const res = await api.delete(`/api/activities/${objetivoId}/enlace`);
		if (miTurno !== turno) return;
		eliminando = false;

		if (res.error) {
			errorAccion = res.error || 'No se pudo dejar de compartir la actividad.';
			toast.error(errorAccion);
			registro.aviso('enlace_eliminar_error', { actividadId: objetivoId, estado: res.status ?? 0 });
			return;
		}

		compartida = false;
		enlaceCreado = '';
		toast.success('Dejaste de compartir esta actividad.');
		registro.info('enlace_eliminado', { actividadId: objetivoId, estado: res.status ?? 200 });
	}

	function seleccionarEnlace(): void {
		if (!campoEnlace) return;
		campoEnlace.focus();
		campoEnlace.select();
		campoEnlace.setSelectionRange(0, enlaceCreado.length);
	}

	async function copiarEnlace(): Promise<void> {
		if (!enlaceCreado) return;
		avisoCopia = '';
		try {
			if (!navigator.clipboard?.writeText) {
				throw new Error('Portapapeles no disponible.');
			}
			await navigator.clipboard.writeText(enlaceCreado);
			copiado = true;
			toast.success('Enlace copiado.');
			clearTimeout(temporizadorCopia);
			temporizadorCopia = setTimeout(() => {
				copiado = false;
			}, 2500);
		} catch {
			seleccionarEnlace();
			avisoCopia = 'No se pudo copiar automáticamente. El enlace quedó seleccionado para copiarlo.';
			registro.aviso('enlace_copia_manual', { actividadId: actividad?.id ?? 0 });
		}
	}

	function reintentarEstado(): void {
		if (actividad) {
			cargarEstado(actividad.id);
		}
	}

	function intentarCerrar(): void {
		if (!creando && !eliminando) {
			alCerrar();
		}
	}
</script>

<Ventana abierta={actividad !== null} titulo="Compartir actividad" alCerrar={intentarCerrar} ancho="32rem">
	{#if actividad}
		<div class="contenido-compartir">
			<p class="resumen">
				Actividad: <strong>{actividad.name}</strong>
			</p>

			<div class="aviso-privacidad" role="note">
				<TriangleAlert size={20} aria-hidden="true" />
				<p>No compartas actividades con nombres o datos de niños.</p>
			</div>

			{#if cargandoEstado}
				<p class="estado-carga" role="status">Consultando estado del enlace…</p>
			{:else if errorEstado}
				<div class="bloque-error" role="alert">
					<p class="mensaje-error">{errorEstado}</p>
					<button
						type="button"
						class="boton boton-secundario"
						onclick={reintentarEstado}
					>
						Reintentar
					</button>
				</div>
			{:else}
				{#if errorAccion}
					<p class="mensaje-error" role="alert">{errorAccion}</p>
				{/if}

				{#if enlaceCreado}
					<div class="campo">
						<label for={idCampoEnlace}>Enlace para compartir</label>
						<input
							bind:this={campoEnlace}
							id={idCampoEnlace}
							class="entrada campo-enlace"
							type="text"
							readonly
							value={enlaceCreado}
							onclick={seleccionarEnlace}
						/>
						<p class="ayuda">
							Copia y guarda este enlace ahora. Por seguridad no se volverá a mostrar al cerrar esta ventana.
						</p>
						{#if avisoCopia}
							<p class="ayuda aviso-seleccion" role="status">{avisoCopia}</p>
						{/if}
					</div>

					<div class="acciones">
						<button type="button" class="boton" onclick={copiarEnlace}>
							{#if copiado}
								<Check size={18} aria-hidden="true" />
								<span>Enlace copiado</span>
							{:else}
								<Copy size={18} aria-hidden="true" />
								<span>Copiar enlace</span>
							{/if}
						</button>
						<button
							type="button"
							class="boton boton-peligro"
							disabled={eliminando || creando}
							onclick={dejarDeCompartir}
						>
							{eliminando ? 'Quitando…' : 'Dejar de compartir'}
						</button>
					</div>
				{:else if compartida}
					<p class="descripcion">
						Esta actividad ya tiene un enlace activo. Por seguridad no guardamos el enlace anterior: si creas un enlace nuevo, el anterior dejará de servir.
					</p>

					<div class="acciones">
						<button
							type="button"
							class="boton"
							disabled={creando || eliminando}
							onclick={crearEnlace}
						>
							<Link2 size={18} aria-hidden="true" />
							<span>{creando ? 'Creando enlace…' : 'Crear enlace nuevo'}</span>
						</button>
						<button
							type="button"
							class="boton boton-peligro"
							disabled={eliminando || creando}
							onclick={dejarDeCompartir}
						>
							{eliminando ? 'Quitando…' : 'Dejar de compartir'}
						</button>
					</div>
				{:else}
					<p class="descripcion">
						Crea un enlace para que otra profesora vea esta actividad y guarde su propia copia. Nunca cambiará tu original.
					</p>

					<div class="acciones">
						<button
							type="button"
							class="boton"
							disabled={creando}
							onclick={crearEnlace}
						>
							<Link2 size={18} aria-hidden="true" />
							<span>{creando ? 'Creando enlace…' : 'Crear enlace'}</span>
						</button>
					</div>
				{/if}
			{/if}
		</div>
	{/if}
</Ventana>

<style>
	.contenido-compartir {
		display: grid;
		gap: var(--e-4);
	}

	.resumen {
		overflow-wrap: anywhere;
	}

	.aviso-privacidad {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-items: start;
		gap: var(--e-3);
		padding: var(--e-3) var(--e-4);
		border: 1px solid var(--resaltador-fuerte);
		border-radius: var(--radio);
		background: var(--resaltador);
		color: var(--tinta);
		font-weight: 700;
	}

	.aviso-privacidad :global(svg) {
		margin-top: 2px;
		color: var(--resaltador-fuerte);
		flex-shrink: 0;
	}

	.estado-carga {
		color: var(--tinta-suave);
	}

	.bloque-error {
		display: grid;
		justify-items: start;
		gap: var(--e-3);
	}

	.descripcion {
		color: var(--tinta-suave);
	}

	.campo-enlace {
		font-size: var(--t-menor);
	}

	.aviso-seleccion {
		color: var(--tinta);
		font-weight: 700;
	}

	.acciones {
		display: flex;
		flex-wrap: wrap;
		gap: var(--e-3);
	}

	.acciones .boton {
		flex: 1 1 auto;
	}
</style>
