<script module lang="ts">
	let contadorEntradas = 0;
</script>

<script lang="ts">
	import { tick } from 'svelte';
	import Ventana from './Ventana.svelte';

	let {
		isOpen = false,
		title = 'Escribir nombre',
		placeholder = 'Escribe aquí',
		defaultValue = '',
		confirmLabel = 'Confirmar',
		onConfirm,
		onCancel
	} = $props<{
		isOpen: boolean;
		title: string;
		placeholder?: string;
		defaultValue?: string;
		confirmLabel?: string;
		onConfirm: (value: string) => void;
		onCancel: () => void;
	}>();

	const idCampo = `modal-entrada-${++contadorEntradas}`;

	let valor = $state('');
	let errorCampo = $state('');
	let campoTexto: HTMLInputElement | null = $state(null);

	$effect(() => {
		if (isOpen) {
			valor = defaultValue;
			errorCampo = '';
			tick().then(() => {
				campoTexto?.focus();
			});
		}
	});

	function manejarEnvio(evento: SubmitEvent): void {
		evento.preventDefault();
		const limpio = valor.trim();
		if (limpio.length === 0) {
			errorCampo = 'Escribe un nombre antes de continuar.';
			campoTexto?.focus();
			return;
		}
		errorCampo = '';
		onConfirm(limpio);
	}
</script>

<Ventana abierta={isOpen} titulo={title} alCerrar={onCancel} ancho="28rem">
	<form class="formulario" onsubmit={manejarEnvio} novalidate>
		<div class="campo">
			<label for={idCampo}>Nombre</label>
			<input
				bind:this={campoTexto}
				id={idCampo}
				class="entrada"
				type="text"
				bind:value={valor}
				{placeholder}
				autocomplete="off"
				aria-invalid={errorCampo ? 'true' : undefined}
				aria-describedby={errorCampo ? `${idCampo}-error` : undefined}
			/>
			{#if errorCampo}
				<p id="{idCampo}-error" class="mensaje-error" role="alert">{errorCampo}</p>
			{/if}
		</div>

		<div class="acciones">
			<button type="button" class="boton boton-secundario" onclick={onCancel}>Cancelar</button>
			<button type="submit" class="boton">{confirmLabel}</button>
		</div>
	</form>
</Ventana>

<style>
	.formulario {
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
