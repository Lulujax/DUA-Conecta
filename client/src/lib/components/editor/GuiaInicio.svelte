<script lang="ts">
	import { tick } from 'svelte';
	import { PASOS_GUIA } from '$lib/editor/pasosGuia';

	interface CajaPantalla {
		left: number;
		top: number;
		width: number;
		height: number;
	}

	const MARGEN_PANTALLA = 12;
	const SEPARACION_TARJETA = 12;
	const MARGEN_FOCO = 4;

	let { abierta = false, alCerrar } = $props<{
		abierta?: boolean;
		alCerrar: () => void;
	}>();

	let indice = $state(0);
	let tarjetaRef: HTMLDivElement | null = $state(null);
	let cajaObjetivo = $state<CajaPantalla | null>(null);
	let posicionTarjeta = $state<{ left: number; top: number } | null>(null);
	let elementoPrevio: HTMLElement | null = null;
	let estabaAbierta = false;

	const pasoActual = $derived(PASOS_GUIA[indice] ?? PASOS_GUIA[0]);
	const esPrimero = $derived(indice === 0);
	const esUltimo = $derived(indice === PASOS_GUIA.length - 1);

	function medirObjetivo(objetivo: string): CajaPantalla | null {
		if (typeof document === 'undefined' || typeof window === 'undefined') {
			return null;
		}
		const elemento = document.querySelector<HTMLElement>(`[data-guia="${objetivo}"]`);
		if (!elemento) {
			return null;
		}
		const rect = elemento.getBoundingClientRect();
		if (rect.width <= 0 || rect.height <= 0) {
			return null;
		}
		const izquierda = Math.max(MARGEN_FOCO, rect.left - MARGEN_FOCO);
		const arriba = Math.max(MARGEN_FOCO, rect.top - MARGEN_FOCO);
		const derecha = Math.min(window.innerWidth - MARGEN_FOCO, rect.right + MARGEN_FOCO);
		const abajo = Math.min(window.innerHeight - MARGEN_FOCO, rect.bottom + MARGEN_FOCO);
		const ancho = derecha - izquierda;
		const alto = abajo - arriba;
		if (ancho <= 0 || alto <= 0) {
			return null;
		}
		return { left: izquierda, top: arriba, width: ancho, height: alto };
	}

	function acotar(valor: number, minimo: number, maximo: number): number {
		if (maximo < minimo) {
			return minimo;
		}
		return Math.max(minimo, Math.min(valor, maximo));
	}

	function calcularPosicionTarjeta(objetivo: CajaPantalla | null): { left: number; top: number } | null {
		if (!objetivo || !tarjetaRef || typeof window === 'undefined') {
			return null;
		}
		const anchoPantalla = window.innerWidth;
		const altoPantalla = window.innerHeight;
		const anchoTarjeta = tarjetaRef.offsetWidth || Math.min(340, anchoPantalla - MARGEN_PANTALLA * 2);
		const altoTarjeta = tarjetaRef.offsetHeight || 220;
		const maxX = anchoPantalla - anchoTarjeta - MARGEN_PANTALLA;
		const maxY = altoPantalla - altoTarjeta - MARGEN_PANTALLA;

		const debajoY = objetivo.top + objetivo.height + SEPARACION_TARJETA;
		if (debajoY + altoTarjeta <= altoPantalla - MARGEN_PANTALLA) {
			const centradoX = objetivo.left + (objetivo.width - anchoTarjeta) / 2;
			return { left: acotar(centradoX, MARGEN_PANTALLA, maxX), top: debajoY };
		}

		const arribaY = objetivo.top - altoTarjeta - SEPARACION_TARJETA;
		if (arribaY >= MARGEN_PANTALLA) {
			const centradoX = objetivo.left + (objetivo.width - anchoTarjeta) / 2;
			return { left: acotar(centradoX, MARGEN_PANTALLA, maxX), top: arribaY };
		}

		const derechaX = objetivo.left + objetivo.width + SEPARACION_TARJETA;
		if (derechaX + anchoTarjeta <= anchoPantalla - MARGEN_PANTALLA) {
			const centradoY = objetivo.top + (objetivo.height - altoTarjeta) / 2;
			return { left: derechaX, top: acotar(centradoY, MARGEN_PANTALLA, maxY) };
		}

		const izquierdaX = objetivo.left - anchoTarjeta - SEPARACION_TARJETA;
		if (izquierdaX >= MARGEN_PANTALLA) {
			const centradoY = objetivo.top + (objetivo.height - altoTarjeta) / 2;
			return { left: izquierdaX, top: acotar(centradoY, MARGEN_PANTALLA, maxY) };
		}

		return null;
	}

	async function actualizarUbicacion(): Promise<void> {
		if (!abierta) {
			return;
		}
		const caja = medirObjetivo(pasoActual.objetivo);
		cajaObjetivo = caja;
		await tick();
		posicionTarjeta = calcularPosicionTarjeta(caja);
	}

	function obtenerEnfocables(): HTMLElement[] {
		if (!tarjetaRef) {
			return [];
		}
		return Array.from(
			tarjetaRef.querySelectorAll<HTMLElement>(
				'button:not(:disabled), [href], input:not(:disabled), [tabindex]:not([tabindex="-1"])'
			)
		);
	}

	function manejarTecla(evento: KeyboardEvent): void {
		if (!abierta) {
			return;
		}
		if (evento.key === 'Escape') {
			evento.preventDefault();
			evento.stopPropagation();
			alCerrar();
			return;
		}
		if (evento.key !== 'Tab') {
			return;
		}
		const enfocables = obtenerEnfocables();
		if (enfocables.length === 0) {
			evento.preventDefault();
			return;
		}
		const primero = enfocables[0];
		const ultimo = enfocables[enfocables.length - 1];
		const activo = document.activeElement;
		if (evento.shiftKey) {
			if (activo === primero || !tarjetaRef?.contains(activo)) {
				evento.preventDefault();
				ultimo.focus();
			}
			return;
		}
		if (activo === ultimo || !tarjetaRef?.contains(activo)) {
			evento.preventDefault();
			primero.focus();
		}
	}

	function irAtras(): void {
		if (indice > 0) {
			indice -= 1;
		}
	}

	function irSiguiente(): void {
		if (esUltimo) {
			alCerrar();
			return;
		}
		indice += 1;
	}

	$effect(() => {
		if (abierta && !estabaAbierta) {
			estabaAbierta = true;
			indice = 0;
			elementoPrevio =
				document.activeElement instanceof HTMLElement ? document.activeElement : null;
			tick().then(() => {
				const enfocables = obtenerEnfocables();
				const objetivoFoco = enfocables[enfocables.length - 1] ?? tarjetaRef;
				objetivoFoco?.focus();
			});
		} else if (!abierta && estabaAbierta) {
			estabaAbierta = false;
			cajaObjetivo = null;
			posicionTarjeta = null;
			if (elementoPrevio && document.contains(elementoPrevio)) {
				elementoPrevio.focus();
			}
			elementoPrevio = null;
		}
	});

	$effect(() => {
		if (!abierta) {
			return;
		}
		void pasoActual.objetivo;
		void actualizarUbicacion();

		const alReubicar = () => {
			void actualizarUbicacion();
		};
		window.addEventListener('resize', alReubicar);
		window.addEventListener('scroll', alReubicar, true);
		window.addEventListener('keydown', manejarTecla, true);
		return () => {
			window.removeEventListener('resize', alReubicar);
			window.removeEventListener('scroll', alReubicar, true);
			window.removeEventListener('keydown', manejarTecla, true);
		};
	});
</script>

{#if abierta}
	<div class="capa-guia" class:sin-objetivo={!cajaObjetivo}>
		{#if cajaObjetivo}
			<div
				class="foco-guia"
				style:left="{cajaObjetivo.left}px"
				style:top="{cajaObjetivo.top}px"
				style:width="{cajaObjetivo.width}px"
				style:height="{cajaObjetivo.height}px"
				aria-hidden="true"
			></div>
		{/if}

		<div
			bind:this={tarjetaRef}
			class="tarjeta"
			class:centrada={!posicionTarjeta}
			style:left={posicionTarjeta ? `${posicionTarjeta.left}px` : undefined}
			style:top={posicionTarjeta ? `${posicionTarjeta.top}px` : undefined}
			role="dialog"
			aria-modal="true"
			aria-labelledby="guia-inicio-titulo"
			aria-describedby="guia-inicio-texto"
			tabindex="-1"
		>
			<p class="contador">Paso {indice + 1} de {PASOS_GUIA.length}</p>
			<h2 id="guia-inicio-titulo">{pasoActual.titulo}</h2>
			<p id="guia-inicio-texto" class="texto">{pasoActual.texto}</p>

			<div class="acciones">
				<button type="button" class="saltar" onclick={alCerrar}>Saltar</button>
				<div class="navegacion">
					<button
						type="button"
						class="boton boton-secundario"
						onclick={irAtras}
						disabled={esPrimero}
					>
						Atrás
					</button>
					<button type="button" class="boton" onclick={irSiguiente}>
						{esUltimo ? 'Finalizar' : 'Siguiente'}
					</button>
				</div>
			</div>
		</div>
	</div>
{/if}

<style>
	.capa-guia {
		position: fixed;
		inset: 0;
		z-index: 2000;
	}

	.capa-guia.sin-objetivo {
		background: var(--velo);
	}

	.foco-guia {
		position: fixed;
		border: 3px solid var(--boligrafo);
		border-radius: var(--radio);
		box-shadow: 0 0 0 9999px var(--velo);
		pointer-events: none;
		transition: left 180ms ease, top 180ms ease, width 180ms ease, height 180ms ease;
	}

	.tarjeta {
		position: fixed;
		z-index: 1;
		display: grid;
		gap: var(--e-3);
		width: min(350px, calc(100vw - 24px));
		padding: var(--e-5);
		border: 1px solid var(--linea);
		border-radius: var(--radio);
		background: var(--hoja);
		color: var(--tinta);
		box-shadow: var(--sombra-flotante);
		transition: left 180ms ease, top 180ms ease;
	}

	.tarjeta.centrada {
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
	}

	.contador {
		color: var(--boligrafo-fuerte);
		font-size: var(--t-menor);
		font-weight: 700;
	}

	h2 {
		font-size: var(--t-medio);
		color: var(--tinta);
	}

	.texto {
		color: var(--tinta);
		font-size: var(--t-base);
		line-height: 1.5;
	}

	.acciones {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--e-2);
		padding-top: var(--e-2);
	}

	.navegacion {
		display: flex;
		flex-wrap: wrap;
		gap: var(--e-2);
	}

	.navegacion .boton {
		padding-inline: var(--e-4);
	}

	.saltar {
		min-height: 44px;
		padding: 0 var(--e-3);
		border: 0;
		border-radius: var(--radio);
		background: transparent;
		color: var(--tinta-suave);
		font-weight: 700;
		cursor: pointer;
	}

	.saltar:hover {
		background: var(--boligrafo-claro);
		color: var(--tinta);
	}

	@media (max-width: 480px) {
		.tarjeta {
			padding: var(--e-4);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.foco-guia,
		.tarjeta {
			transition: none;
		}
	}
</style>
