<script lang="ts">
	import type { Snippet } from 'svelte';
	import PasswordField from '$lib/components/ui/PasswordField.svelte';
	import PasswordStrength from '$lib/components/ui/PasswordStrength.svelte';

	let {
		idCampo = 'nueva-clave',
		etiqueta = 'Nueva contraseña',
		textoBoton = 'Guardar contraseña',
		cargando = false,
		errorFormulario = '',
		errorCampo = '',
		nuevaClave = $bindable(''),
		esValida = $bindable(false),
		antesDelCampo,
		alEnviar
	} = $props<{
		idCampo?: string;
		etiqueta?: string;
		textoBoton?: string;
		cargando?: boolean;
		errorFormulario?: string;
		errorCampo?: string;
		nuevaClave?: string;
		esValida?: boolean;
		antesDelCampo?: Snippet;
		alEnviar: () => void | Promise<void>;
	}>();

	function manejarEnvio(evento: SubmitEvent): void {
		evento.preventDefault();
		alEnviar();
	}
</script>

<form class="formulario-clave" onsubmit={manejarEnvio} novalidate>
	{#if errorFormulario}
		<p class="mensaje-error aviso-error" role="alert">{errorFormulario}</p>
	{/if}

	{#if antesDelCampo}
		{@render antesDelCampo()}
	{/if}

	<PasswordField
		id={idCampo}
		label={etiqueta}
		bind:value={nuevaClave}
		autocomplete="new-password"
		error={errorCampo}
		required
	/>

	<PasswordStrength password={nuevaClave} bind:isValid={esValida} />

	<div class="acciones">
		<button type="submit" class="boton" disabled={cargando}>
			{cargando ? 'Guardando…' : textoBoton}
		</button>
	</div>
</form>

<style>
	.formulario-clave {
		display: grid;
		gap: var(--e-4);
	}

	.aviso-error {
		padding: var(--e-3) var(--e-4);
		border-radius: var(--radio);
		background: var(--margen-claro);
	}

	.acciones {
		display: flex;
		flex-wrap: wrap;
		gap: var(--e-3);
		margin-top: var(--e-2);
	}
</style>
