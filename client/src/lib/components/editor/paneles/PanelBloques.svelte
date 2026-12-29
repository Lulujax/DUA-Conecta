<script lang="ts">
	import Contact from '@lucide/svelte/icons/contact';
	import AlignJustify from '@lucide/svelte/icons/align-justify';
	import PencilLine from '@lucide/svelte/icons/pencil-line';
	import Grid3x3 from '@lucide/svelte/icons/grid-3x3';
	import ListChecks from '@lucide/svelte/icons/list-checks';
	import CheckCheck from '@lucide/svelte/icons/check-check';
	import Cable from '@lucide/svelte/icons/cable';
	import TextCursorInput from '@lucide/svelte/icons/text-cursor-input';
	import Ruler from '@lucide/svelte/icons/ruler';
	import Calculator from '@lucide/svelte/icons/calculator';
	import Ticket from '@lucide/svelte/icons/ticket';
	import Table from '@lucide/svelte/icons/table';
	import { editorStore } from '$lib/editor/editor.store.svelte';
	import type { TipoBloque } from '$lib/editor/bloques';
	import { panelAbierto } from '../panelAbierto.svelte';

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

	function agregar(tipo: TipoBloque) {
		editorStore.addBlock(tipo, tipo === 'tabla' ? { filas, columnas } : undefined);
		panelAbierto.cerrarEnTelefono();
	}
</script>

<h2>Bloques</h2>
<p class="ayuda">Piezas listas. Tócalas dos veces en la hoja para cambiar el texto.</p>
{#each BLOQUES as { tipo, nombre, Icono } (tipo)}
	<button class="opcion" onclick={() => agregar(tipo)}><Icono size={20} aria-hidden="true" />{nombre}</button>
{/each}

<form onsubmit={(evento) => { evento.preventDefault(); agregar('tabla'); }}>
	<label>Filas<input type="number" min="1" max={FILAS_MAXIMAS} required bind:value={filas} /></label>
	<label>Columnas<input type="number" min="1" max={COLUMNAS_MAXIMAS} required bind:value={columnas} /></label>
	<button class="opcion"><Table size={20} aria-hidden="true" />Agregar tabla</button>
</form>

<style>
	form {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--e-2);
		margin-top: var(--e-2);
		padding: var(--e-3) var(--e-2) 0;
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

	form button {
		grid-column: 1 / -1;
	}
</style>
