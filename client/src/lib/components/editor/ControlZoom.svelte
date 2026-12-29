<script lang="ts">
	import Minus from '@lucide/svelte/icons/minus';
	import Plus from '@lucide/svelte/icons/plus';
	import { vista } from '$lib/editor/vista.svelte';
</script>

<div class="zoom" role="group" aria-label="Acercar la hoja">
	<button class="boton-icono" onclick={() => vista.cambiar('alejar')} title="Alejar" aria-label="Alejar"><Minus size={18} aria-hidden="true" /></button>
	<button class="porcentaje" onclick={() => vista.ajustar()} disabled={vista.estaAjustada} title="Ajustar a la pantalla">
		{Math.round(vista.escala * 100)}%
	</button>
	<button class="boton-icono" onclick={() => vista.cambiar('acercar')} title="Acercar" aria-label="Acercar"><Plus size={18} aria-hidden="true" /></button>
</div>

<style>
	.zoom {
		position: absolute;
		right: var(--e-4);
		bottom: var(--e-4);
		display: flex;
		align-items: center;
		border: 1px solid var(--linea);
		border-radius: var(--radio-boton);
		background: var(--hoja);
		box-shadow: var(--sombra-hoja);
	}

	.zoom .boton-icono {
		border-radius: 50%;
	}

	.porcentaje {
		min-width: 52px;
		min-height: 44px;
		padding: 0;
		border: 0;
		background: transparent;
		color: var(--tinta);
		font-variant-numeric: tabular-nums;
		cursor: pointer;
	}

	.porcentaje:disabled {
		cursor: default;
	}
</style>
