<script lang="ts">
	import { browser } from '$app/environment';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import Copy from '@lucide/svelte/icons/copy';
	import { api } from '$lib/api';
	import {
		calcularEscalaVistaPrevia,
		esCodigoCompartidoValido,
		MENSAJE_ENLACE_NO_DISPONIBLE,
		rutaEditorActividad,
		rutaLoginConRegreso
	} from '$lib/compartidas/enlaces';
	import CreditoHoja from '$lib/components/editor/CreditoHoja.svelte';
	import Marca from '$lib/components/marca/Marca.svelte';
	import BotonTema from '$lib/components/ui/BotonTema.svelte';
	import Draggable from '$lib/editor/Draggable.svelte';
	import { normalizarElementos } from '$lib/editor/normalizar';
	import { registro } from '$lib/editor/registro';
	import { ALTO_HOJA, ANCHO_HOJA, type ElementoEditor } from '$lib/editor/tipos';
	import { isAuthLoading, user } from '$lib/stores/auth';
	import { toast } from '$lib/stores/toast.svelte';

	interface ActividadCompartida {
		nombre: string;
		elementos: ElementoEditor[];
	}

	const codigo = $derived(page.params.codigo ?? '');

	let actividad = $state<ActividadCompartida | null>(null);
	let cargando = $state(true);
	let noDisponible = $state(false);
	let errorTemporal = $state('');
	let copiando = $state(false);
	let anchoMarco = $state(0);

	const escala = $derived(calcularEscalaVistaPrevia(anchoMarco));

	let turno = 0;

	async function cargarCompartida(codigoActual: string): Promise<void> {
		const miTurno = ++turno;
		actividad = null;
		noDisponible = false;
		errorTemporal = '';

		if (!esCodigoCompartidoValido(codigoActual)) {
			cargando = false;
			noDisponible = true;
			return;
		}

		cargando = true;
		const res = await api.get(`/api/compartidas/${encodeURIComponent(codigoActual)}`);
		if (miTurno !== turno) return;
		cargando = false;

		if (res.status === 404) {
			noDisponible = true;
			return;
		}

		if (res.error || !res.actividad || typeof res.actividad.name !== 'string') {
			errorTemporal =
				res.error || 'No se pudo cargar la actividad. Revisa tu conexión e inténtalo de nuevo.';
			registro.aviso('compartida_carga_error', { estado: res.status ?? 0 });
			return;
		}

		const elementos = normalizarElementos(res.actividad.elements);
		actividad = {
			nombre: res.actividad.name,
			elementos
		};
		registro.info('compartida_cargada', {
			estado: res.status ?? 200,
			totalElementos: elementos.length
		});
	}

	$effect(() => {
		if (!browser) return;
		cargarCompartida(codigo);
	});

	async function usarCopia(): Promise<void> {
		if (!actividad || copiando || !esCodigoCompartidoValido(codigo)) return;
		if (!$user) {
			await goto(rutaLoginConRegreso(codigo));
			return;
		}

		copiando = true;
		try {
			const res = await api.post(`/api/compartidas/${encodeURIComponent(codigo)}/copia`, {});

			if (res.status === 401) {
				await goto(rutaLoginConRegreso(codigo));
				return;
			}

			if (res.status === 404) {
				actividad = null;
				noDisponible = true;
				return;
			}

			if (
				res.error ||
				!res.activity ||
				!Number.isInteger(res.activity.id) ||
				res.activity.id <= 0
			) {
				toast.error(res.error || 'No se pudo crear tu copia.');
				registro.aviso('compartida_copia_error', { estado: res.status ?? 0 });
				return;
			}

			const destino = rutaEditorActividad(
				res.activity as { id: number; template_id?: string | number | null }
			);
			registro.info('compartida_copia_creada', {
				actividadId: res.activity.id,
				estado: res.status ?? 201
			});
			toast.success('Copia creada en tus actividades.');
			await goto(destino);
		} finally {
			copiando = false;
		}
	}
</script>

<svelte:head>
	<title>{actividad ? `${actividad.nombre} - DUA-Conecta` : 'Actividad compartida - DUA-Conecta'}</title>
	<meta name="robots" content="noindex" />
	<meta name="referrer" content="no-referrer" />
</svelte:head>

<div class="pagina-compartida">
	<header class="encabezado-sitio">
		<div class="contenedor barra">
			<Marca destino={$user ? '/dashboard' : '/'} />
			<div class="controles-barra">
				<BotonTema />
				{#if $user}
					<a href="/dashboard" class="boton boton-secundario">Mi panel</a>
				{/if}
			</div>
		</div>
	</header>

	<main class="contenedor contenido">
		{#if cargando}
			<p class="cargando" role="status">Cargando actividad compartida…</p>
		{:else if noDisponible}
			<section class="hoja estado">
				<h1>Actividad no disponible</h1>
				<p>{MENSAJE_ENLACE_NO_DISPONIBLE}</p>
				<a href={$user ? '/dashboard' : '/'} class="boton boton-secundario">
					{$user ? 'Ir a mi panel' : 'Ir al inicio'}
				</a>
			</section>
		{:else if errorTemporal}
			<section class="estado estado-error" role="alert">
				<h1>No se pudo cargar la actividad</h1>
				<p class="mensaje-error">{errorTemporal}</p>
				<button
					type="button"
					class="boton boton-secundario"
					onclick={() => cargarCompartida(codigo)}
				>
					Reintentar
				</button>
			</section>
		{:else if actividad}
			<header class="cabecera-actividad">
				<div class="titulo-actividad">
					<p class="etiqueta">Actividad compartida</p>
					<h1>{actividad.nombre}</h1>
					<p class="ayuda">
						{#if $user}
							Trabajarás siempre sobre tu propia copia. La actividad original no cambia.
						{:else}
							Para adaptarla, guarda una copia en tu cuenta. Si aún no entraste, te llevaremos a iniciar sesión y volverás aquí.
						{/if}
					</p>
				</div>

				<button
					type="button"
					class="boton boton-grande"
					disabled={copiando || $isAuthLoading}
					aria-busy={copiando ? 'true' : undefined}
					onclick={usarCopia}
				>
					<Copy size={20} aria-hidden="true" />
					<span>{copiando ? 'Creando tu copia…' : 'Usar una copia'}</span>
				</button>
			</header>

			<section class="zona-hoja" aria-label="Vista previa de solo lectura de la actividad">
				<div class="marco-hoja" bind:clientWidth={anchoMarco}>
					<div
						class="medida-hoja"
						style:width="{ANCHO_HOJA * escala}px"
						style:height="{ALTO_HOJA * escala}px"
					>
						<div class="escala-hoja" style:transform="scale({escala})">
							<div
								class="hoja-compartida"
								inert
								style:width="{ANCHO_HOJA}px"
								style:height="{ALTO_HOJA}px"
							>
								{#each actividad.elementos as elemento (elemento.id)}
									<Draggable
										element={elemento}
										isSelected={false}
										conManejadores={false}
										zoomScale={escala}
									/>
								{/each}
								<CreditoHoja elementos={actividad.elementos} />
							</div>
						</div>
					</div>
				</div>
			</section>
		{/if}
	</main>
</div>

<style>
	.pagina-compartida {
		min-height: 100dvh;
		display: flex;
		flex-direction: column;
	}

	.encabezado-sitio {
		border-bottom: 1px solid var(--linea);
		background: var(--hoja);
		padding-block: calc(var(--e-2) + env(safe-area-inset-top)) var(--e-2);
	}

	.barra {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--e-3);
	}

	.controles-barra {
		display: flex;
		align-items: center;
		gap: var(--e-3);
	}

	.contenido {
		padding-block: var(--e-6) var(--e-8);
	}

	.cabecera-actividad {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		justify-content: space-between;
		gap: var(--e-4);
		padding-bottom: var(--e-5);
		margin-bottom: var(--e-6);
		border-bottom: 1px solid var(--linea);
	}

	.titulo-actividad {
		display: grid;
		gap: var(--e-2);
		max-width: var(--ancho-lectura);
	}

	.etiqueta {
		color: var(--boligrafo-fuerte);
		font-size: var(--t-menor);
		font-weight: 700;
	}

	h1 {
		overflow-wrap: anywhere;
	}

	.cabecera-actividad .ayuda {
		font-size: var(--t-base);
	}

	.zona-hoja {
		overflow: hidden;
		padding-block: var(--e-2);
	}

	.marco-hoja {
		width: 100%;
		max-width: 700px;
		margin-inline: auto;
	}

	.medida-hoja {
		margin-inline: auto;
		overflow: hidden;
		border: 1px solid var(--linea);
		border-radius: var(--radio);
		box-shadow: var(--sombra-hoja);
	}

	.escala-hoja {
		position: relative;
		width: max-content;
		transform-origin: top left;
	}

	.hoja-compartida {
		position: relative;
		isolation: isolate;
		overflow: hidden;
		background: var(--text-on-primary);
		pointer-events: none;
		user-select: none;
	}

	.estado {
		display: grid;
		justify-items: start;
		gap: var(--e-4);
		max-width: 36rem;
		margin-inline: auto;
		padding: var(--e-6);
	}

	.estado-error {
		border-radius: var(--radio);
		background: var(--margen-claro);
	}

	@media (max-width: 480px) {
		.barra {
			padding-inline: var(--e-4);
		}

		.contenido {
			padding-inline: var(--e-4);
			padding-block: var(--e-5) var(--e-7);
		}

		.cabecera-actividad .boton {
			width: 100%;
		}

		.estado {
			padding: var(--e-5) var(--e-4);
		}
	}
</style>
