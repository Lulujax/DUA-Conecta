<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { api } from '$lib/api';
	import FormularioNuevaClave from '$lib/components/cuentas/FormularioNuevaClave.svelte';
	import PaginaCuenta from '$lib/components/cuentas/PaginaCuenta.svelte';
	import { toast } from '$lib/stores/toast.svelte';

	let token = $derived(page.url.searchParams.get('token') ?? '');
	let correo = $derived(page.url.searchParams.get('email') ?? '');
	let enlaceInvalido = $derived(token.length === 0 || correo.length === 0);

	let nuevaClave = $state('');
	let claveValida = $state(false);
	let cargando = $state(false);
	let errorNuevaClave = $state('');
	let errorFormulario = $state('');

	async function restablecerClave(): Promise<void> {
		errorNuevaClave = '';
		errorFormulario = '';

		if (!claveValida) {
			errorNuevaClave = 'La nueva contraseña debe cumplir los 4 requisitos.';
			return;
		}

		cargando = true;
		const res = await api.post('/auth/reset-password-confirm', {
			email: correo,
			code: token,
			newPassword: nuevaClave
		});
		cargando = false;

		if (res.error || !res.success) {
			errorFormulario = res.error || 'No se pudo cambiar la contraseña.';
			return;
		}

		toast.success('Contraseña actualizada. Ya puedes entrar.');
		goto('/login', { replaceState: true });
	}
</script>

<PaginaCuenta
	titulo={enlaceInvalido ? 'Enlace no válido' : 'Nueva contraseña'}
	entrada={enlaceInvalido
		? 'Este enlace está incompleto o ya caducó.'
		: 'Escribe tu nueva contraseña siguiendo los cuatro requisitos.'}
>
	{#if enlaceInvalido}
		<div class="estado-invalido">
			<p>Pide un nuevo enlace de recuperación para cambiar tu contraseña.</p>
			<a href="/forgot-password" class="boton">Pedir un enlace nuevo</a>
		</div>
	{:else}
		<FormularioNuevaClave
			idCampo="nueva-clave-restablecer"
			etiqueta="Nueva contraseña"
			textoBoton="Cambiar contraseña"
			{cargando}
			{errorFormulario}
			errorCampo={errorNuevaClave}
			bind:nuevaClave
			bind:esValida={claveValida}
			alEnviar={restablecerClave}
		>
			{#snippet antesDelCampo()}
				<p class="cuenta-objetivo">
					Cuenta: <strong>{correo}</strong>
				</p>
			{/snippet}
		</FormularioNuevaClave>
	{/if}

	{#snippet pie()}
		<p><a href="/login">Volver a iniciar sesión</a></p>
	{/snippet}
</PaginaCuenta>

<style>
	.estado-invalido {
		display: grid;
		justify-items: start;
		gap: var(--e-4);
	}

	.cuenta-objetivo {
		overflow-wrap: anywhere;
	}
</style>
