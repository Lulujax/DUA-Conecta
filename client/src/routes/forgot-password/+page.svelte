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

	let correo = $state('');
	let nuevaClave = $state('');
	let claveValida = $state(false);
	let cargando = $state(false);
	let enviado = $state(false);

	let errorCorreo = $state('');
	let errorNuevaClave = $state('');
	let errorFormulario = $state('');

	async function solicitarEnlace(evento: SubmitEvent): Promise<void> {
		evento.preventDefault();
		errorCorreo = '';
		errorFormulario = '';

		const correoLimpio = correo.trim();
		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoLimpio)) {
			errorCorreo = 'Escribe un correo electrónico válido.';
			return;
		}

		cargando = true;
		const res = await api.post('/auth/forgot-password', { email: correoLimpio });
		cargando = false;

		if (res.error) {
			errorFormulario = res.error;
			return;
		}

		enviado = true;
	}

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
		: 'Escribe tu correo para recibir un enlace de recuperación.'}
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
	{:else if enviado}
		<div class="aviso-enviado" role="status">
			<p>
				Si ese correo tiene una cuenta, te llegará un enlace para restablecer tu contraseña.
			</p>
			<p class="ayuda">
				Revisa tu bandeja de entrada y también la carpeta de correo no deseado.
			</p>
		</div>
	{:else}
		<form class="formulario" onsubmit={solicitarEnlace} novalidate>
			{#if errorFormulario}
				<p class="mensaje-error aviso-error" role="alert">{errorFormulario}</p>
			{/if}

			<div class="campo">
				<label for="correo-recuperar">Correo electrónico</label>
				<input
					id="correo-recuperar"
					class="entrada"
					type="email"
					autocomplete="email"
					bind:value={correo}
					placeholder="docente@ejemplo.com"
					required
					aria-invalid={errorCorreo ? 'true' : undefined}
					aria-describedby={errorCorreo ? 'correo-recuperar-error' : undefined}
				/>
				{#if errorCorreo}
					<p id="correo-recuperar-error" class="mensaje-error" role="alert">{errorCorreo}</p>
				{/if}
			</div>

			<button type="submit" class="boton" disabled={cargando}>
				{cargando ? 'Enviando…' : 'Enviar enlace'}
			</button>
		</form>
	{/if}

	{#snippet pie()}
		<p><a href="/login">Volver a iniciar sesión</a></p>
	{/snippet}
</PaginaCuenta>

<style>
	.formulario {
		display: grid;
		gap: var(--e-4);
	}

	.cuenta-objetivo {
		font-size: var(--t-base);
		color: var(--tinta);
		overflow-wrap: anywhere;
	}

	.aviso-error {
		padding: var(--e-3) var(--e-4);
		border-radius: var(--radio);
		background: var(--margen-claro);
	}

	.aviso-enviado {
		display: grid;
		gap: var(--e-2);
		padding: var(--e-4);
		border-radius: var(--radio);
		background: var(--pizarra-claro);
	}
</style>
