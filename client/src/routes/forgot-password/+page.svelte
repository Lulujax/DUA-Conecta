<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { api } from '$lib/api';
	import FormularioNuevaClave from '$lib/components/cuentas/FormularioNuevaClave.svelte';
	import PaginaCuenta from '$lib/components/cuentas/PaginaCuenta.svelte';
	import { toast } from '$lib/stores/toast.svelte';

	let token = $derived(page.url.searchParams.get('token') ?? '');
	let correoEnlace = $derived(page.url.searchParams.get('email') ?? '');
	let modoRestablecer = $derived(token.length > 0 && correoEnlace.length > 0);

	let nuevaClave = $state('');
	let claveValida = $state(false);
	let cargando = $state(false);

	let errorNuevaClave = $state('');
	let errorFormulario = $state('');

	async function guardarNuevaClave(): Promise<void> {
		errorNuevaClave = '';
		errorFormulario = '';

		if (!claveValida) {
			errorNuevaClave = 'La nueva contraseña debe cumplir los 4 requisitos.';
			return;
		}

		cargando = true;
		const res = await api.post('/auth/reset-password-confirm', {
			email: correoEnlace,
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
	titulo={modoRestablecer ? 'Nueva contraseña' : 'Recuperar contraseña'}
	entrada={modoRestablecer
		? 'Crea una nueva contraseña para recuperar el acceso a tu cuenta.'
		: ''}
>
	{#if modoRestablecer}
		<FormularioNuevaClave
			idCampo="nueva-clave-recuperar"
			etiqueta="Nueva contraseña"
			textoBoton="Cambiar contraseña"
			{cargando}
			{errorFormulario}
			errorCampo={errorNuevaClave}
			bind:nuevaClave
			bind:esValida={claveValida}
			alEnviar={guardarNuevaClave}
		>
			{#snippet antesDelCampo()}
				<p class="ayuda cuenta-objetivo">
					Cuenta: <strong>{correoEnlace}</strong>
				</p>
			{/snippet}
		</FormularioNuevaClave>
	{:else}
		<div class="aviso-pendiente" role="status">
			<p>Recuperar la contraseña por correo todavía no está disponible.</p>
			<p class="ayuda">
				Si tu cuenta usa un correo de Google, puedes entrar con el botón «Continuar con Google».
			</p>
		</div>
	{/if}

	{#snippet pie()}
		<p><a href="/login">Volver a iniciar sesión</a></p>
	{/snippet}
</PaginaCuenta>

<style>
	.cuenta-objetivo {
		font-size: var(--t-base);
		color: var(--tinta);
		overflow-wrap: anywhere;
	}

	.aviso-pendiente {
		display: grid;
		gap: var(--e-2);
		padding: var(--e-4);
		border-radius: var(--radio);
		background: var(--pizarra-claro);
	}
</style>
