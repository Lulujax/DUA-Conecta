<script lang="ts">
	import { tick } from 'svelte';
	import Ventana from '../ui/Ventana.svelte';

	let {
		abierta = false,
		alSeguir,
		alEmpezarDeNuevo,
		alCerrar
	} = $props<{
		abierta?: boolean;
		alSeguir: () => void;
		alEmpezarDeNuevo: () => void;
		alCerrar: () => void;
	}>();

	let botonSeguir: HTMLButtonElement | null = $state(null);

	$effect(() => {
		if (abierta) {
			tick().then(() => {
				botonSeguir?.focus();
			});
		}
	});
</script>

<Ventana {abierta} titulo="¿Seguir donde quedaste?" {alCerrar} ancho="28rem">
	<div class="cuerpo">
		<p class="mensaje">
			Hay cambios guardados en esta computadora que todavía no se subieron. Puedes continuar desde ese punto o empezar de nuevo.
		</p>
		<div class="acciones">
			<button type="button" class="boton boton-secundario" onclick={alEmpezarDeNuevo}>
				Empezar de nuevo
			</button>
			<button bind:this={botonSeguir} type="button" class="boton" onclick={alSeguir}>
				Seguir
			</button>
		</div>
	</div>
</Ventana>

<style>
	.cuerpo {
		display: grid;
		gap: var(--e-5);
	}

	.mensaje {
		color: var(--tinta);
		line-height: 1.5;
	}

	.acciones {
		display: flex;
		flex-wrap: wrap;
		justify-content: flex-end;
		gap: var(--e-3);
	}
</style>
