<script lang="ts">
	import Ventana from './Ventana.svelte';

	let {
		isOpen = false,
		title,
		message,
		confirmLabel = 'Confirmar',
		onConfirm,
		onCancel,
		isBusy = false
	} = $props<{
		isOpen: boolean;
		title: string;
		message: string;
		confirmLabel?: string;
		onConfirm: () => void | Promise<void>;
		onCancel: () => void;
		isBusy?: boolean;
	}>();

	function intentarCerrar(): void {
		if (!isBusy) {
			onCancel();
		}
	}
</script>

<Ventana abierta={isOpen} titulo={title} alCerrar={intentarCerrar} ancho="28rem">
	<div class="contenido-confirmacion">
		<p>{message}</p>
		<div class="acciones">
			<button
				type="button"
				class="boton boton-secundario"
				onclick={onCancel}
				disabled={isBusy}
			>
				Cancelar
			</button>
			<button
				type="button"
				class="boton boton-peligro"
				onclick={onConfirm}
				disabled={isBusy}
			>
				{isBusy ? 'Procesando…' : confirmLabel}
			</button>
		</div>
	</div>
</Ventana>

<style>
	.contenido-confirmacion {
		display: grid;
		gap: var(--e-5);
	}

	.acciones {
		display: flex;
		flex-wrap: wrap;
		justify-content: flex-end;
		gap: var(--e-3);
	}
</style>
