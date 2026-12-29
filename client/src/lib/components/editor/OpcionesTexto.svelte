<script lang="ts">
	import { onMount } from 'svelte';
	import Baseline from '@lucide/svelte/icons/baseline';
	import Highlighter from '@lucide/svelte/icons/highlighter';
	import MoveVertical from '@lucide/svelte/icons/move-vertical';
	import Plus from '@lucide/svelte/icons/plus';
	import Minus from '@lucide/svelte/icons/minus';
	import Bold from '@lucide/svelte/icons/bold';
	import Italic from '@lucide/svelte/icons/italic';
	import Underline from '@lucide/svelte/icons/underline';
	import List from '@lucide/svelte/icons/list';
	import ListOrdered from '@lucide/svelte/icons/list-ordered';
	import AlignLeft from '@lucide/svelte/icons/align-left';
	import AlignCenter from '@lucide/svelte/icons/align-center';
	import AlignRight from '@lucide/svelte/icons/align-right';
	import AlignJustify from '@lucide/svelte/icons/align-justify';
	import { editorStore } from '$lib/editor/editor.store.svelte';
	import {
		aplicarFormato,
		obtenerSeleccionDeTexto,
		recuperarSeleccionDeTexto,
		type ComandoFormato
	} from './formatoTexto';

	const LETRAS = [
		'Andika',
		'Atkinson Hyperlegible',
		'Arial',
		'Verdana',
		'Comic Sans MS',
		'Times New Roman',
		'Georgia',
		'Courier New',
		'Anton',
		'Oswald'
	];
	const INTERLINEADOS = [1, 1.15, 1.4, 1.5, 2, 2.5, 3];
	const FORMATOS = [
		{ comando: 'bold', nombre: 'Negrita', Icono: Bold },
		{ comando: 'italic', nombre: 'Cursiva', Icono: Italic },
		{ comando: 'underline', nombre: 'Subrayado', Icono: Underline }
	] as const;
	const LISTAS = [
		{ comando: 'insertUnorderedList', nombre: 'Lista con viñetas', Icono: List },
		{ comando: 'insertOrderedList', nombre: 'Lista numerada', Icono: ListOrdered }
	] as const;
	const ALINEACIONES = [
		{ valor: 'left', nombre: 'Alinear a la izquierda', Icono: AlignLeft },
		{ valor: 'center', nombre: 'Centrar', Icono: AlignCenter },
		{ valor: 'right', nombre: 'Alinear a la derecha', Icono: AlignRight },
		{ valor: 'justify', nombre: 'Justificar', Icono: AlignJustify }
	] as const;

	let activos = $state({ bold: false, italic: false, underline: false });
	let rangoGuardado: Range | null = null;

	const elemento = $derived(editorStore.selectedElement);

	function conservarSeleccion(evento: Event) {
		evento.preventDefault();
		rangoGuardado = obtenerSeleccionDeTexto();
	}

	function formatear(comando: ComandoFormato, valor?: string) {
		recuperarSeleccionDeTexto(rangoGuardado);
		aplicarFormato(editorStore.selectedElementId, comando, valor);
		rangoGuardado = null;
		actualizarActivos();
	}

	function actualizarActivos() {
		if (!document.activeElement?.classList.contains('text-content')) return;
		activos = {
			bold: document.queryCommandState('bold'),
			italic: document.queryCommandState('italic'),
			underline: document.queryCommandState('underline')
		};
	}

	onMount(() => {
		document.addEventListener('selectionchange', actualizarActivos);
		return () => document.removeEventListener('selectionchange', actualizarActivos);
	});
</script>

{#if elemento}
	<div class="grupo">
		<label class="solo-lectores" for="letra">Letra</label>
		<select
			id="letra"
			class="control letra"
			value={elemento.fontFamily ?? 'Arial'}
			onchange={(evento) => editorStore.updateSelectedElement({ fontFamily: evento.currentTarget.value }, true)}
		>
			{#each LETRAS as letra (letra)}<option value={letra}>{letra}</option>{/each}
		</select>

		<button class="boton-icono" onclick={() => editorStore.changeFontSize(-1)} title="Achicar letra" aria-label="Achicar letra">
			<Minus size={18} aria-hidden="true" />
		</button>
		<input
			class="control numero"
			type="number"
			min="8"
			max="120"
			aria-label="Tamaño de letra"
			value={elemento.fontSize ?? 16}
			onchange={editorStore.updateFontSizeFromInput}
		/>
		<button class="boton-icono" onclick={() => editorStore.changeFontSize(1)} title="Agrandar letra" aria-label="Agrandar letra">
			<Plus size={18} aria-hidden="true" />
		</button>
	</div>

	<div class="grupo">
		{#each FORMATOS as { comando, nombre, Icono } (comando)}
			<button
				class="boton-icono"
				aria-pressed={activos[comando]}
				onpointerdown={conservarSeleccion}
				onmousedown={(evento) => evento.preventDefault()}
				onclick={() => formatear(comando)}
				title={nombre}
				aria-label={nombre}
			>
				<Icono size={18} aria-hidden="true" />
			</button>
		{/each}
		<label class="color" title="Color de letra">
			<Baseline size={18} aria-hidden="true" />
			<span class="solo-lectores">Color de letra</span>
			<input
				type="color"
				value={elemento.color?.length === 7 ? elemento.color : '#000000'}
				onpointerdown={() => (rangoGuardado = obtenerSeleccionDeTexto())}
				onchange={(evento) => formatear('foreColor', evento.currentTarget.value)}
			/>
		</label>
		<label class="color" title="Color de resaltado">
			<Highlighter size={18} aria-hidden="true" />
			<span class="solo-lectores">Color de resaltado</span>
			<input
				type="color"
				value="#ffe066"
				onpointerdown={() => (rangoGuardado = obtenerSeleccionDeTexto())}
				onchange={(evento) => formatear('hiliteColor', evento.currentTarget.value)}
			/>
		</label>
	</div>

	<div class="grupo">
		{#each ALINEACIONES as { valor, nombre, Icono } (valor)}
			<button
				class="boton-icono"
				aria-pressed={(elemento.textAlign ?? 'left') === valor}
				onclick={() => editorStore.changeTextAlign(valor)}
				title={nombre}
				aria-label={nombre}
			>
				<Icono size={18} aria-hidden="true" />
			</button>
		{/each}
		{#each LISTAS as { comando, nombre, Icono } (comando)}
			<button
				class="boton-icono"
				onpointerdown={conservarSeleccion}
				onmousedown={(evento) => evento.preventDefault()}
				onclick={() => formatear(comando)}
				title={nombre}
				aria-label={nombre}
			>
				<Icono size={18} aria-hidden="true" />
			</button>
		{/each}
		<label class="color" title="Espacio entre líneas">
			<MoveVertical size={18} aria-hidden="true" />
			<span class="solo-lectores">Espacio entre líneas</span>
			<select
				class="control"
				value={elemento.lineHeight ?? 1.4}
				onchange={(evento) => editorStore.changeLineHeight(Number(evento.currentTarget.value))}
			>
				{#each INTERLINEADOS as interlineado (interlineado)}
					<option value={interlineado}>{interlineado}</option>
				{/each}
			</select>
		</label>
	</div>
{/if}
