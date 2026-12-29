<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';
	import Eye from '@lucide/svelte/icons/eye';
	import EyeOff from '@lucide/svelte/icons/eye-off';

	let {
		id,
		label,
		value = $bindable(''),
		autocomplete = undefined,
		error = '',
		placeholder = '',
		required = false
	} = $props<{
		id: string;
		label: string;
		value?: string;
		autocomplete?: HTMLInputAttributes['autocomplete'];
		error?: string;
		placeholder?: string;
		required?: boolean;
	}>();

	let visible = $state(false);
</script>

<div class="campo">
	<label for={id}>{label}</label>
	<div class="envoltorio">
		<input
			{id}
			class="entrada entrada-clave"
			type={visible ? 'text' : 'password'}
			bind:value
			{autocomplete}
			{placeholder}
			{required}
			aria-invalid={error ? 'true' : undefined}
			aria-describedby={error ? `${id}-error` : undefined}
		/>
		<button
			type="button"
			class="boton-icono alternar"
			onclick={() => (visible = !visible)}
			aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
			aria-pressed={visible}
			title={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
		>
			{#if visible}
				<EyeOff size={20} aria-hidden="true" />
			{:else}
				<Eye size={20} aria-hidden="true" />
			{/if}
		</button>
	</div>
	{#if error}
		<p id="{id}-error" class="mensaje-error" role="alert">{error}</p>
	{/if}
</div>

<style>
	.envoltorio {
		position: relative;
		display: flex;
		align-items: center;
	}

	.entrada-clave {
		padding-right: 3.25rem;
	}

	.alternar {
		position: absolute;
		right: 2px;
	}
</style>
