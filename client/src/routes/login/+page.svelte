<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { api } from '$lib/api';
	import PaginaCuenta from '$lib/components/cuentas/PaginaCuenta.svelte';
	import PasswordField from '$lib/components/ui/PasswordField.svelte';
	import { enlaceCuentaConRegreso, rutaDeRegreso } from '$lib/cuentas/regreso';
	import { user } from '$lib/stores/auth';
	import { toast } from '$lib/stores/toast.svelte';

	const volverCrudo = $derived(page.url.searchParams.get('volver'));
	const destinoAlEntrar = $derived(rutaDeRegreso(volverCrudo));
	const enlaceRegistro = $derived(enlaceCuentaConRegreso('/register', volverCrudo));

	let correo = $state('');
	let clave = $state('');
	let cargando = $state(false);
	let errorCorreo = $state('');
	let errorClave = $state('');
	let errorFormulario = $state('');

	async function iniciarSesion(evento: SubmitEvent): Promise<void> {
		evento.preventDefault();
		errorCorreo = '';
		errorClave = '';
		errorFormulario = '';

		const correoLimpio = correo.trim();
		if (correoLimpio.length === 0) {
			errorCorreo = 'Escribe tu correo electrónico.';
			return;
		}
		if (clave.length === 0) {
			errorClave = 'Escribe tu contraseña.';
			return;
		}

		cargando = true;
		const res = await api.post('/auth/login', {
			email: correoLimpio,
			password: clave
		});
		cargando = false;

		if (res.error || !res.success || !res.user || !res.token) {
			errorFormulario = res.error || 'Correo o contraseña incorrectos.';
			return;
		}

		user.loginSuccess(res.user, res.token);
		toast.success(`Hola, ${res.user.name}.`);
		goto(destinoAlEntrar);
	}
</script>

<PaginaCuenta
	titulo="Iniciar sesión"
	entrada="Entra con tu correo y contraseña para abrir tus actividades."
>
	<form class="formulario" onsubmit={iniciarSesion} novalidate>
		{#if errorFormulario}
			<p class="mensaje-error aviso-error" role="alert">{errorFormulario}</p>
		{/if}

		<div class="campo">
			<label for="correo-entrar">Correo electrónico</label>
			<input
				id="correo-entrar"
				class="entrada"
				type="email"
				autocomplete="email"
				bind:value={correo}
				placeholder="docente@ejemplo.com"
				required
				aria-invalid={errorCorreo ? 'true' : undefined}
				aria-describedby={errorCorreo ? 'correo-entrar-error' : undefined}
			/>
			{#if errorCorreo}
				<p id="correo-entrar-error" class="mensaje-error" role="alert">{errorCorreo}</p>
			{/if}
		</div>

		<PasswordField
			id="clave-entrar"
			label="Contraseña"
			bind:value={clave}
			autocomplete="current-password"
			error={errorClave}
			required
		/>

		<p class="recuperar">
			<a href="/forgot-password">¿Olvidaste tu contraseña?</a>
		</p>

		<button type="submit" class="boton" disabled={cargando}>
			{cargando ? 'Entrando…' : 'Entrar'}
		</button>
	</form>

	{#snippet pie()}
		<p>
			¿Todavía no tienes cuenta? <a href={enlaceRegistro}>Crear cuenta</a>
		</p>
	{/snippet}
</PaginaCuenta>

<style>
	.formulario {
		display: grid;
		gap: var(--e-4);
	}

	.aviso-error {
		padding: var(--e-3) var(--e-4);
		border-radius: var(--radio);
		background: var(--margen-claro);
	}

	.recuperar a {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
	}
</style>
