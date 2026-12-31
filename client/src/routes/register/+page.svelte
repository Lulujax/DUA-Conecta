<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { api } from '$lib/api';
	import BotonGoogle from '$lib/components/cuentas/BotonGoogle.svelte';
	import PaginaCuenta from '$lib/components/cuentas/PaginaCuenta.svelte';
	import PasswordField from '$lib/components/ui/PasswordField.svelte';
	import PasswordStrength from '$lib/components/ui/PasswordStrength.svelte';
	import { enlaceCuentaConRegreso, rutaDeRegreso } from '$lib/cuentas/regreso';
	import { user } from '$lib/stores/auth';
	import { toast } from '$lib/stores/toast.svelte';

	const volverCrudo = $derived(page.url.searchParams.get('volver'));
	const destinoAlEntrar = $derived(rutaDeRegreso(volverCrudo));
	const enlaceEntrar = $derived(enlaceCuentaConRegreso('/login', volverCrudo));

	let nombre = $state('');
	let correo = $state('');
	let clave = $state('');
	let confirmarClave = $state('');
	let claveValida = $state(false);
	let aceptoTerminos = $state(false);
	let cargando = $state(false);

	let errorNombre = $state('');
	let errorCorreo = $state('');
	let errorClave = $state('');
	let errorConfirmar = $state('');
	let errorTerminos = $state('');
	let errorFormulario = $state('');

	function limpiarErrores(): void {
		errorNombre = '';
		errorCorreo = '';
		errorClave = '';
		errorConfirmar = '';
		errorTerminos = '';
		errorFormulario = '';
	}

	async function crearCuenta(evento: SubmitEvent): Promise<void> {
		evento.preventDefault();
		limpiarErrores();

		const nombreLimpio = nombre.trim();
		const correoLimpio = correo.trim();
		let hayError = false;

		if (nombreLimpio.length < 2) {
			errorNombre = 'Escribe tu nombre completo (al menos 2 letras).';
			hayError = true;
		}
		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoLimpio)) {
			errorCorreo = 'Escribe un correo electrónico válido.';
			hayError = true;
		}
		if (!claveValida) {
			errorClave = 'La contraseña debe cumplir los 4 requisitos.';
			hayError = true;
		}
		if (confirmarClave.length === 0) {
			errorConfirmar = 'Repite tu contraseña.';
			hayError = true;
		} else if (clave !== confirmarClave) {
			errorConfirmar = 'Las contraseñas no coinciden.';
			hayError = true;
		}
		if (!aceptoTerminos) {
			errorTerminos = 'Debes aceptar los términos del servicio para crear tu cuenta.';
			hayError = true;
		}

		if (hayError) {
			return;
		}

		cargando = true;
		const res = await api.post('/auth/register', {
			name: nombreLimpio,
			email: correoLimpio,
			password: clave
		});
		cargando = false;

		if (res.status === 409 || res._status === 409) {
			errorCorreo = 'Este correo ya tiene una cuenta. Inicia sesión o usa otro correo.';
			return;
		}

		if (res.error || !res.success || !res.user || !res.token) {
			errorFormulario = res.error || 'No se pudo crear la cuenta.';
			return;
		}

		user.loginSuccess(res.user, res.token);
		toast.success('Cuenta creada.');
		goto(destinoAlEntrar);
	}
</script>

<PaginaCuenta
	titulo="Crear cuenta"
	entrada="Guarda tus actividades adaptadas y descárgalas cuando las necesites."
>
	<BotonGoogle destino={destinoAlEntrar} avisoTerminos />

	<form class="formulario" onsubmit={crearCuenta} novalidate>
		{#if errorFormulario}
			<p class="mensaje-error aviso-error" role="alert">{errorFormulario}</p>
		{/if}

		<div class="campo">
			<label for="nombre-registro">Nombre completo</label>
			<input
				id="nombre-registro"
				class="entrada"
				type="text"
				autocomplete="name"
				bind:value={nombre}
				placeholder="María González"
				required
				aria-invalid={errorNombre ? 'true' : undefined}
				aria-describedby={errorNombre ? 'nombre-registro-error' : undefined}
			/>
			{#if errorNombre}
				<p id="nombre-registro-error" class="mensaje-error" role="alert">{errorNombre}</p>
			{/if}
		</div>

		<div class="campo">
			<label for="correo-registro">Correo electrónico</label>
			<input
				id="correo-registro"
				class="entrada"
				type="email"
				autocomplete="email"
				bind:value={correo}
				placeholder="maria@ejemplo.com"
				required
				aria-invalid={errorCorreo ? 'true' : undefined}
				aria-describedby={errorCorreo ? 'correo-registro-error' : undefined}
			/>
			{#if errorCorreo}
				<p id="correo-registro-error" class="mensaje-error" role="alert">{errorCorreo}</p>
			{/if}
		</div>

		<div class="bloque-clave">
			<PasswordField
				id="clave-registro"
				label="Contraseña"
				bind:value={clave}
				autocomplete="new-password"
				error={errorClave}
				required
			/>
			<PasswordStrength password={clave} bind:isValid={claveValida} />
		</div>

		<PasswordField
			id="confirmar-clave-registro"
			label="Repite la contraseña"
			bind:value={confirmarClave}
			autocomplete="new-password"
			error={errorConfirmar}
			required
		/>

		<div class="campo-casilla">
			<label class="casilla" for="terminos-registro">
				<input
					id="terminos-registro"
					type="checkbox"
					bind:checked={aceptoTerminos}
					aria-invalid={errorTerminos ? 'true' : undefined}
					aria-describedby={errorTerminos ? 'terminos-registro-error' : undefined}
				/>
				<span>
					Acepto los <a href="/legal/terminos">Términos del servicio</a> y la
					<a href="/legal/privacidad">Política de privacidad</a>.
				</span>
			</label>
			{#if errorTerminos}
				<p id="terminos-registro-error" class="mensaje-error" role="alert">{errorTerminos}</p>
			{/if}
		</div>

		<button type="submit" class="boton" disabled={cargando}>
			{cargando ? 'Creando cuenta…' : 'Crear cuenta'}
		</button>
	</form>

	{#snippet pie()}
		<p>
			¿Ya tienes cuenta? <a href={enlaceEntrar}>Iniciar sesión</a>
		</p>
	{/snippet}
</PaginaCuenta>

<style>
	.formulario {
		display: grid;
		gap: var(--e-4);
	}

	.bloque-clave {
		display: grid;
		gap: var(--e-3);
	}

	.aviso-error {
		padding: var(--e-3) var(--e-4);
		border-radius: var(--radio);
		background: var(--margen-claro);
	}

	.campo-casilla {
		display: grid;
		gap: var(--e-2);
	}

	.casilla {
		display: flex;
		align-items: flex-start;
		gap: var(--e-3);
		min-height: 44px;
		padding-top: var(--e-1);
		cursor: pointer;
	}

	.casilla input {
		width: 22px;
		height: 22px;
		margin-top: 2px;
		flex-shrink: 0;
		accent-color: var(--boligrafo);
	}
</style>
