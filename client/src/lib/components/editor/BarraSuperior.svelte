<script lang="ts">
	import ArrowLeft from '@lucide/svelte/icons/arrow-left';
	import Undo2 from '@lucide/svelte/icons/undo-2';
	import Redo2 from '@lucide/svelte/icons/redo-2';
	import Save from '@lucide/svelte/icons/save';
	import Download from '@lucide/svelte/icons/download';
	import { editorStore } from '$lib/editor/editor.store.svelte';

	let { guardando, descargando, alGuardar, alDescargar } = $props<{
		guardando: boolean;
		descargando: boolean;
		alGuardar: () => void;
		alDescargar: () => void;
	}>();

	const estado = $derived(
		editorStore.hasUnsavedChanges
			? 'Cambios sin guardar'
			: editorStore.currentActivityId
				? 'Guardada'
				: 'Plantilla sin cambios'
	);
</script>

<header>
	<a href="/dashboard/plantillas" class="salir">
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
		<p class:pendiente={editorStore.hasUnsavedChanges} role="status">{estado}</p>
	</div>

	<div class="historial">
		<button class="boton-icono" onclick={editorStore.undo} disabled={!editorStore.canUndo} title="Deshacer" aria-label="Deshacer">
			<Undo2 size={20} aria-hidden="true" />
		</button>
		<button class="boton-icono" onclick={editorStore.redo} disabled={!editorStore.canRedo} title="Rehacer" aria-label="Rehacer">
			<Redo2 size={20} aria-hidden="true" />
		</button>
	</div>

	<div class="acciones">
		<button class="boton boton-secundario" onclick={alGuardar} disabled={guardando || descargando}>
			<Save size={18} aria-hidden="true" />
			<span>{guardando ? 'Guardando…' : 'Guardar'}</span>
		</button>
		<button class="boton" onclick={alDescargar} disabled={guardando || descargando} aria-label={descargando ? 'Creando PDF' : 'Descargar PDF'}>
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

	.historial,
	.acciones {
		display: flex;
		gap: var(--e-2);
	}

	.acciones .boton {
		padding-inline: var(--e-4);
		white-space: nowrap;
	}

	.corto {
		display: none;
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

		.historial {
			grid-row: 2;
			grid-column: 3;
			gap: 0;
		}

		.acciones {
			grid-row: 1;
			grid-column: 2 / 4;
			justify-self: end;
		}

		.largo {
			display: none;
		}

		.corto {
			display: inline;
		}
	}
</style>
