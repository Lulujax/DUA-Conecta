<script lang="ts">
	import ArrowLeft from '@lucide/svelte/icons/arrow-left';
	import BookOpen from '@lucide/svelte/icons/book-open';
	import Download from '@lucide/svelte/icons/download';
	import Info from '@lucide/svelte/icons/info';
	import Redo2 from '@lucide/svelte/icons/redo-2';
	import Save from '@lucide/svelte/icons/save';
	import Undo2 from '@lucide/svelte/icons/undo-2';
	import { editorStore } from '$lib/editor/editor.store.svelte';
	import type { EstadoGuardado } from '$lib/editor/guardadoAutomatico';

	let {
		guardando,
		descargando,
		estadoGuardado = 'al-dia',
		alGuardar,
		alDescargar,
		alSalir,
		alFacilLectura,
		alAbrirAyuda
	} = $props<{
		guardando: boolean;
		descargando: boolean;
		estadoGuardado?: EstadoGuardado;
		alGuardar: () => void;
		alDescargar: () => void;
		alSalir: () => void;
		alFacilLectura: () => void;
		alAbrirAyuda: () => void;
	}>();

	const estaGuardando = $derived(guardando || estadoGuardado === 'guardando');
	const sinConexion = $derived(!estaGuardando && estadoGuardado === 'sin-conexion');
	const tieneCambios = $derived(
		!estaGuardando &&
			!sinConexion &&
			(editorStore.hasUnsavedChanges || estadoGuardado === 'pendiente')
	);

	const estado = $derived.by(() => {
		if (estaGuardando) {
			return 'Guardando…';
		}
		if (sinConexion) {
			return 'Sin conexión: guardado en esta computadora';
		}
		if (tieneCambios) {
			return 'Cambios sin guardar';
		}
		if (editorStore.currentActivityId !== null) {
			return 'Guardada';
		}
		return 'Todavía sin guardar';
	});

	function manejarSalir(evento: MouseEvent): void {
		if (evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey || evento.button !== 0) {
			return;
		}
		evento.preventDefault();
		alSalir();
	}
</script>

<header>
	<a href="/dashboard/plantillas" class="salir" onclick={manejarSalir}>
		<ArrowLeft size={20} aria-hidden="true" />
		<span>Salir</span>
	</a>

	<div class="nombre">
		<label for="nombre-actividad" class="solo-lectores">Nombre de la actividad</label>
		<input
			id="nombre-actividad"
			type="text"
			maxlength="100"
			autocomplete="off"
			value={editorStore.activityName}
			oninput={(evento) => editorStore.updateActivityName(evento.currentTarget.value)}
		/>
		<p class:pendiente={tieneCambios} class:sin-conexion={sinConexion} role="status">{estado}</p>
	</div>

	<div class="utilidades">
		<button
			type="button"
			class="boton-icono"
			onclick={editorStore.undo}
			disabled={!editorStore.canUndo}
			title="Deshacer"
			aria-label="Deshacer"
		>
			<Undo2 size={20} aria-hidden="true" />
		</button>
		<button
			type="button"
			class="boton-icono"
			onclick={editorStore.redo}
			disabled={!editorStore.canRedo}
			title="Rehacer"
			aria-label="Rehacer"
		>
			<Redo2 size={20} aria-hidden="true" />
		</button>
		<button
			type="button"
			class="boton-lectura"
			onclick={alFacilLectura}
			title="Hacer más fácil de leer"
			aria-label="Hacer más fácil de leer"
		>
			<BookOpen size={18} aria-hidden="true" />
			<span class="etiqueta-lectura">Fácil de leer</span>
		</button>
		<button
			type="button"
			class="boton-icono"
			onclick={alAbrirAyuda}
			title="Ayuda y atajos"
			aria-label="Ayuda y atajos"
		>
			<Info size={20} aria-hidden="true" />
		</button>
	</div>

	<div class="acciones">
		<button
			type="button"
			class="boton boton-secundario"
			onclick={alGuardar}
			disabled={guardando || descargando}
		>
			<Save size={18} aria-hidden="true" />
			<span>{guardando ? 'Guardando…' : 'Guardar'}</span>
		</button>
		<button
			type="button"
			class="boton"
			data-guia="descargar"
			onclick={alDescargar}
			disabled={guardando || descargando}
			aria-label={descargando ? 'Creando PDF' : 'Descargar PDF'}
		>
			<Download size={18} aria-hidden="true" />
			<span class="largo">{descargando ? 'Creando PDF…' : 'Descargar PDF'}</span>
			<span class="corto" aria-hidden="true">PDF</span>
		</button>
	</div>
</header>

<style>
	header {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto auto;
		align-items: center;
		gap: var(--e-3);
		padding: var(--e-2) var(--e-4);
		border-bottom: 1px solid var(--linea);
		background: var(--hoja);
	}

	.salir {
		display: inline-flex;
		align-items: center;
		gap: var(--e-2);
		min-height: 44px;
		padding-right: var(--e-3);
		color: var(--tinta);
		text-decoration: none;
	}

	.salir:hover span {
		text-decoration: underline;
	}

	.nombre input {
		width: 100%;
		max-width: 26rem;
		min-height: 32px;
		padding: 0 var(--e-2);
		overflow: hidden;
		border: 1px solid transparent;
		border-radius: var(--radio);
		background: transparent;
		font-family: var(--letra-titulo);
		font-weight: 700;
		text-overflow: ellipsis;
	}

	.nombre input:hover {
		border-color: var(--linea);
	}

	.nombre p {
		padding-left: calc(var(--e-2) + 1px);
		color: var(--tinta-suave);
		font-size: var(--t-menor);
		line-height: 1.3;
	}

	.nombre .pendiente {
		color: var(--boligrafo);
	}

	.nombre .sin-conexion {
		color: var(--error);
		font-weight: 700;
	}

	.utilidades,
	.acciones {
		display: flex;
		align-items: center;
		gap: var(--e-2);
	}

	.boton-lectura {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: var(--e-2);
		min-width: 44px;
		min-height: 44px;
		padding: 0 var(--e-3);
		border: 1px solid var(--linea);
		border-radius: var(--radio);
		background: var(--hoja);
		color: var(--tinta);
		font-size: var(--t-menor);
		font-weight: 700;
		white-space: nowrap;
		cursor: pointer;
	}

	.boton-lectura:hover {
		border-color: var(--boligrafo);
		background: var(--boligrafo-claro);
		color: var(--boligrafo-fuerte);
	}

	.acciones .boton {
		padding-inline: var(--e-4);
		white-space: nowrap;
	}

	.corto {
		display: none;
	}

	@media (max-width: 1180px) and (min-width: 901px) {
		.etiqueta-lectura {
			display: none;
		}

		.boton-lectura {
			padding: 0;
		}
	}

	@media (max-width: 900px) {
		header {
			grid-template-columns: auto minmax(0, 1fr) auto;
			gap: var(--e-1) var(--e-2);
			padding: var(--e-2) var(--e-3);
		}

		.nombre {
			grid-row: 2;
			grid-column: 1 / 3;
		}

		.utilidades {
			grid-row: 2;
			grid-column: 3;
			gap: var(--e-1);
		}

		.acciones {
			grid-row: 1;
			grid-column: 2 / 4;
			justify-self: end;
		}

		.etiqueta-lectura {
			display: none;
		}

		.boton-lectura {
			padding: 0;
		}

		.largo {
			display: none;
		}

		.corto {
			display: inline;
		}
	}

	@media (max-width: 560px) {
		.nombre {
			grid-row: 2;
			grid-column: 1 / -1;
		}

		.utilidades {
			grid-row: 3;
			grid-column: 1 / -1;
			justify-content: flex-start;
		}

		.etiqueta-lectura {
			display: inline;
		}

		.boton-lectura {
			padding: 0 var(--e-3);
		}

		.acciones .boton {
			padding-inline: var(--e-3);
		}
	}

	@media (max-width: 900px) {
		header {
			padding-top: calc(var(--e-2) + env(safe-area-inset-top));
		}

		.nombre input {
			min-height: 44px;
		}
	}

	@media (max-width: 560px) {
		header {
			grid-template-columns: repeat(3, 44px) minmax(0, 1fr) auto;
			gap: 0 var(--e-1);
			padding: calc(var(--e-1) + env(safe-area-inset-top)) var(--e-2) var(--e-1);
		}

		.salir {
			grid-row: 1;
			grid-column: 1;
			justify-content: center;
			padding: 0;
		}

		.salir span {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
		}

		.nombre {
			grid-row: 1;
			grid-column: 2 / -1;
			padding-right: 48px;
		}

		.nombre p {
			margin-top: -10px;
			padding-bottom: var(--e-1);
		}

		.utilidades {
			display: contents;
		}

		.utilidades > * {
			grid-row: 2;
		}

		.utilidades > :last-child {
			grid-row: 1;
			grid-column: -2;
			justify-self: end;
		}

		.boton-lectura {
			padding: 0;
			border-color: transparent;
		}

		.etiqueta-lectura {
			display: none;
		}

		.acciones {
			grid-row: 2;
			grid-column: 5;
			gap: var(--e-1);
		}

		.acciones .boton-secundario :global(svg) {
			display: none;
		}
	}

	@media (max-width: 350px) {
		.acciones .boton {
			padding-inline: var(--e-2);
		}

		.acciones .boton :global(svg) {
			display: none;
		}
	}

	@media (min-width: 561px) and (max-width: 900px) and (max-height: 480px) {
		header {
			grid-template-columns: auto minmax(0, 1fr) auto auto;
			padding-block: calc(var(--e-1) + env(safe-area-inset-top)) var(--e-1);
		}

		.nombre {
			grid-row: 1;
			grid-column: 2;
		}

		.nombre p {
			margin-top: -10px;
		}

		.utilidades {
			grid-row: 1;
			grid-column: 3;
		}

		.acciones {
			grid-column: 4;
		}
	}
</style>
