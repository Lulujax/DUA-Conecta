<script lang="ts">
	import AlignJustify from '@lucide/svelte/icons/align-justify';
	import ArrowRightLeft from '@lucide/svelte/icons/arrow-right-left';
	import Award from '@lucide/svelte/icons/award';
	import Cable from '@lucide/svelte/icons/cable';
	import Calculator from '@lucide/svelte/icons/calculator';
	import CheckCheck from '@lucide/svelte/icons/check-check';
	import Contact from '@lucide/svelte/icons/contact';
	import Grid3x3 from '@lucide/svelte/icons/grid-3x3';
	import ListChecks from '@lucide/svelte/icons/list-checks';
	import ListOrdered from '@lucide/svelte/icons/list-ordered';
	import MessageSquare from '@lucide/svelte/icons/message-square';
	import PencilLine from '@lucide/svelte/icons/pencil-line';
	import Ruler from '@lucide/svelte/icons/ruler';
	import Scissors from '@lucide/svelte/icons/scissors';
	import Search from '@lucide/svelte/icons/search';
	import Table from '@lucide/svelte/icons/table';
	import TextCursorInput from '@lucide/svelte/icons/text-cursor-input';
	import Ticket from '@lucide/svelte/icons/ticket';
	import type { TipoBloque } from '$lib/editor/bloques';
	import {
		LIMITES_APOYO,
		crearBloqueApoyo,
		type TipoBloqueApoyo
	} from '$lib/editor/bloquesApoyo';
	import { editorStore } from '$lib/editor/editor.store.svelte';
	import { panelAbierto } from '../panelAbierto.svelte';
	import VentanaFrase from '../VentanaFrase.svelte';
	import VentanaSopa from '../VentanaSopa.svelte';

	const BLOQUES = [
		{ tipo: 'datos', nombre: 'Nombre, fecha y grado', Icono: Contact },
		{ tipo: 'renglones', nombre: 'Renglones para escribir', Icono: AlignJustify },
		{ tipo: 'caligrafia', nombre: 'Renglones de caligrafía', Icono: PencilLine },
		{ tipo: 'opciones', nombre: 'Opciones para marcar', Icono: ListChecks },
		{ tipo: 'verdadero-falso', nombre: 'Verdadero o falso', Icono: CheckCheck },
		{ tipo: 'unir', nombre: 'Unir con flechas', Icono: Cable },
		{ tipo: 'completar', nombre: 'Completar la frase', Icono: TextCursorInput },
		{ tipo: 'recta', nombre: 'Recta numérica', Icono: Ruler },
		{ tipo: 'operacion', nombre: 'Operación vertical', Icono: Calculator },
		{ tipo: 'cuadricula', nombre: 'Cuadrícula', Icono: Grid3x3 },
		{ tipo: 'ficha', nombre: '¡Gana tu ficha aquí!', Icono: Ticket }
	] as const;
	const FILAS_MAXIMAS = 12;
	const COLUMNAS_MAXIMAS = 8;

	let filas = $state(3);
	let columnas = $state(3);
	let pasosRutina = $state<number>(LIMITES_APOYO.rutina.defecto);
	let cantidadFichas = $state<number>(LIMITES_APOYO['tablero-fichas'].defecto);
	let cantidadTarjetas = $state<number>(LIMITES_APOYO.tarjetas.defecto);
	let ventanaFraseAbierta = $state(false);
	let ventanaSopaAbierta = $state(false);

	function agregar(tipo: TipoBloque): void {
		editorStore.addBlock(tipo, tipo === 'tabla' ? { filas, columnas } : undefined);
		panelAbierto.cerrarEnTelefono();
	}

	function agregarApoyo(tipo: TipoBloqueApoyo, cantidad?: number): void {
		const agregado = editorStore.addElements((capa) => crearBloqueApoyo(tipo, capa, cantidad));
		if (agregado) {
			panelAbierto.cerrarEnTelefono();
		}
	}
</script>

<h2>Bloques</h2>
<p class="ayuda">Piezas listas. Tócalas dos veces en la hoja para cambiar el texto.</p>
{#each BLOQUES as { tipo, nombre, Icono } (tipo)}
	<button type="button" class="opcion" onclick={() => agregar(tipo)}>
		<Icono size={20} aria-hidden="true" />{nombre}
	</button>
{/each}

<form
	class="form-tabla"
	onsubmit={(evento) => {
		evento.preventDefault();
		agregar('tabla');
	}}
>
	<label>Filas<input type="number" min="1" max={FILAS_MAXIMAS} required bind:value={filas} /></label>
	<label>
		Columnas
		<input type="number" min="1" max={COLUMNAS_MAXIMAS} required bind:value={columnas} />
	</label>
	<button type="submit" class="opcion"><Table size={20} aria-hidden="true" />Agregar tabla</button>
</form>

<div class="apoyos">
	<h3>Apoyos para el aula</h3>

	<button type="button" class="opcion" onclick={() => (ventanaFraseAbierta = true)}>
		<MessageSquare size={20} aria-hidden="true" />Frase con pictogramas
	</button>

	<button type="button" class="opcion" onclick={() => agregarApoyo('primero-despues')}>
		<ArrowRightLeft size={20} aria-hidden="true" />Primero / Después
	</button>

	<form
		class="form-apoyo"
		onsubmit={(evento) => {
			evento.preventDefault();
			agregarApoyo('rutina', Number(pasosRutina));
		}}
	>
		<label>
			Pasos ({LIMITES_APOYO.rutina.minimo} a {LIMITES_APOYO.rutina.maximo})
			<input
				type="number"
				min={LIMITES_APOYO.rutina.minimo}
				max={LIMITES_APOYO.rutina.maximo}
				required
				bind:value={pasosRutina}
			/>
		</label>
		<button type="submit" class="opcion">
			<ListOrdered size={20} aria-hidden="true" />Rutina del día
		</button>
	</form>

	<form
		class="form-apoyo"
		onsubmit={(evento) => {
			evento.preventDefault();
			agregarApoyo('tablero-fichas', Number(cantidadFichas));
		}}
	>
		<label>
			Fichas ({LIMITES_APOYO['tablero-fichas'].minimo} a {LIMITES_APOYO['tablero-fichas'].maximo})
			<input
				type="number"
				min={LIMITES_APOYO['tablero-fichas'].minimo}
				max={LIMITES_APOYO['tablero-fichas'].maximo}
				required
				bind:value={cantidadFichas}
			/>
		</label>
		<button type="submit" class="opcion">
			<Award size={20} aria-hidden="true" />Tablero de fichas
		</button>
	</form>

	<form
		class="form-apoyo"
		onsubmit={(evento) => {
			evento.preventDefault();
			agregarApoyo('tarjetas', Number(cantidadTarjetas));
		}}
	>
		<label>
			Tarjetas ({LIMITES_APOYO.tarjetas.minimo} a {LIMITES_APOYO.tarjetas.maximo})
			<input
				type="number"
				min={LIMITES_APOYO.tarjetas.minimo}
				max={LIMITES_APOYO.tarjetas.maximo}
				required
				bind:value={cantidadTarjetas}
			/>
		</label>
		<button type="submit" class="opcion">
			<Scissors size={20} aria-hidden="true" />Tarjetas para recortar
		</button>
	</form>

	<button type="button" class="opcion" onclick={() => (ventanaSopaAbierta = true)}>
		<Search size={20} aria-hidden="true" />Sopa de letras
	</button>
</div>

<VentanaFrase
	abierta={ventanaFraseAbierta}
	alCerrar={() => (ventanaFraseAbierta = false)}
	alAgregar={() => panelAbierto.cerrarEnTelefono()}
/>

<VentanaSopa
	abierta={ventanaSopaAbierta}
	alCerrar={() => (ventanaSopaAbierta = false)}
	alAgregar={() => panelAbierto.cerrarEnTelefono()}
/>

<style>
	.form-tabla {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--e-2);
		margin-top: var(--e-2);
		padding: var(--e-3) var(--e-2) 0;
		border-top: 1px solid var(--linea);
	}

	.form-tabla button {
		grid-column: 1 / -1;
	}

	.apoyos {
		display: grid;
		gap: var(--e-2);
		margin-top: var(--e-3);
		padding-top: var(--e-3);
		border-top: 1px solid var(--linea);
	}

	h3 {
		padding-inline: var(--e-2);
		font-size: var(--t-base);
	}

	.form-apoyo {
		display: grid;
		gap: var(--e-1);
		padding: var(--e-2) var(--e-2) 0;
		border-top: 1px solid var(--linea);
	}

	label {
		display: grid;
		gap: 2px;
		font-size: var(--t-menor);
	}

	input {
		width: 100%;
		height: 44px;
		padding-inline: var(--e-2);
		border: 1px solid var(--tinta-suave);
		border-radius: var(--radio);
		background: var(--hoja);
	}
</style>
