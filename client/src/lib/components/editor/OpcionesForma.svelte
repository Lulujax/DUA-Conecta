<script lang="ts">
	import { editorStore } from '$lib/editor/editor.store.svelte';
	import { FORMAS_CON_RELLENO } from '$lib/editor/formas';
	import { FORMAS } from './nombresFormas';

	const GROSOR_MINIMO = 1;
	const GROSOR_MAXIMO = 50;

	const elemento = $derived(editorStore.selectedElement);
	const tieneRelleno = $derived(elemento?.shapeType !== undefined && FORMAS_CON_RELLENO.has(elemento.shapeType));
	const estaRelleno = $derived(Boolean(elemento?.fill) && elemento?.fill !== 'transparent');

	function colorCompleto(color: string | null | undefined, respaldo: string): string {
		if (!color) return respaldo;
		if (/^#[0-9a-f]{6}$/i.test(color)) return color;
		if (/^#[0-9a-f]{3}$/i.test(color)) return '#' + [...color.slice(1)].map((letra) => letra + letra).join('');
		return respaldo;
	}

	function cambiarGrosor(valor: string) {
		const grosor = Number.parseInt(valor, 10);
		if (Number.isNaN(grosor)) return;
		const ajustado = Math.min(GROSOR_MAXIMO, Math.max(GROSOR_MINIMO, grosor));
		editorStore.updateSelectedElement({ strokeWidth: ajustado }, true);
	}
</script>

{#if elemento}
	<div class="grupo">
		{#if elemento.type === 'shape'}
		<label class="solo-lectores" for="tipo-forma">Forma</label>
		<select
			id="tipo-forma"
			class="control"
			value={elemento.shapeType}
			onchange={(evento) => editorStore.updateSelectedElement({ shapeType: evento.currentTarget.value }, true)}
		>
			{#each FORMAS as [tipo, nombre] (tipo)}<option value={tipo}>{nombre}</option>{/each}
		</select>
		{/if}
		<label class="color">
			{elemento.type === 'drawing' ? 'Color' : 'Borde'}
			<input
				type="color"
				value={colorCompleto(elemento.stroke, '#000000')}
				oninput={(evento) => editorStore.updateSelectedElement({ stroke: evento.currentTarget.value }, false)}
				onchange={(evento) => editorStore.updateSelectedElement({ stroke: evento.currentTarget.value }, true)}
			/>
		</label>
		<label class="color">
			Grosor
			<input
				class="control numero"
				type="number"
				min={GROSOR_MINIMO}
				max={GROSOR_MAXIMO}
				value={elemento.strokeWidth ?? 4}
				onchange={(evento) => cambiarGrosor(evento.currentTarget.value)}
			/>
		</label>
	</div>
	{#if tieneRelleno}
		<div class="grupo">
			<label class="color">
				Relleno
				<input
					type="color"
					value={colorCompleto(elemento.fill, '#ffffff')}
					oninput={(evento) => editorStore.updateSelectedElement({ fill: evento.currentTarget.value }, false)}
					onchange={(evento) => editorStore.updateSelectedElement({ fill: evento.currentTarget.value }, true)}
				/>
			</label>
			<button class="texto" disabled={!estaRelleno} onclick={() => editorStore.updateSelectedElement({ fill: null }, true)}>
				Quitar relleno
			</button>
		</div>
	{/if}
{/if}
