<script lang="ts">
	import X from '@lucide/svelte/icons/x';
	import { COLORES_DIBUJO, GROSORES, herramienta } from '$lib/editor/herramienta.svelte';

	const PUNTO_MENOR = 6;
	const AUMENTO_PUNTO = 6;
	const grosores = $derived(herramienta.modo === 'seleccionar' ? [] : GROSORES[herramienta.modo]);
</script>

<div class="grupo">
	<button class="texto salir" onclick={() => herramienta.elegir('seleccionar')}>
		<X size={18} aria-hidden="true" />Terminar
	</button>
</div>
{#if herramienta.modo !== 'borrador'}
	<div class="grupo" role="group" aria-label="Color">
		{#each COLORES_DIBUJO as { valor, nombre } (valor)}
			<button
				class="muestra"
				style:--muestra={valor}
				aria-pressed={herramienta.color === valor}
				title={nombre}
				aria-label={nombre}
				onclick={() => herramienta.elegirColor(valor)}
			></button>
		{/each}
		<label class="color">
			Otro
			<input type="color" value={herramienta.color} oninput={(evento) => herramienta.elegirColor(evento.currentTarget.value)} />
		</label>
	</div>
{/if}
<div class="grupo" role="group" aria-label="Grosor">
	{#each grosores as grosor, indice (grosor)}
		<button
			class="boton-icono"
			aria-pressed={herramienta.grosor === grosor}
			title="Grosor {indice + 1} de {grosores.length}"
			aria-label="Grosor {indice + 1} de {grosores.length}"
			onclick={() => herramienta.elegirGrosor(grosor)}
		>
			<span class="punto" style:width="{PUNTO_MENOR + indice * AUMENTO_PUNTO}px"></span>
		</button>
	{/each}
</div>

<style>
	.salir {
		display: inline-flex;
		align-items: center;
		gap: var(--e-2);
		font-weight: 700;
	}

	.muestra {
		position: relative;
		width: 36px;
		height: 44px;
		padding: 0;
		border: 0;
		background: transparent;
		cursor: pointer;
	}

	.muestra::before {
		position: absolute;
		inset: 8px 4px;
		border: 1px solid var(--tinta-suave);
		border-radius: 50%;
		background: var(--muestra);
		content: '';
	}

	.muestra[aria-pressed='true']::before {
		outline: 3px solid var(--boligrafo);
		outline-offset: 2px;
	}

	.punto {
		display: block;
		aspect-ratio: 1;
		border-radius: 50%;
		background: currentColor;
	}
</style>
