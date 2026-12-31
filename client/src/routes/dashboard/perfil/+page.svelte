<script lang="ts">
	import { api } from '$lib/api';
	import FormularioNuevaClave from '$lib/components/cuentas/FormularioNuevaClave.svelte';
	import PasswordField from '$lib/components/ui/PasswordField.svelte';
	import { user } from '$lib/stores/auth';
	import { toast } from '$lib/stores/toast.svelte';

	let claveActual = $state('');
	let nuevaClave = $state('');
	let esClaveValida = $state(false);
	let guardando = $state(false);
	let errorFormulario = $state('');
	let errorClaveActual = $state('');
	let errorNuevaClave = $state('');
	let mensajeExito = $state('');

	async function cambiarClave(): Promise<void> {
		errorFormulario = '';
		errorClaveActual = '';
		errorNuevaClave = '';
		mensajeExito = '';

		if (claveActual.trim().length === 0) {
			errorClaveActual = 'Escribe tu contraseña actual.';
			return;
		}
		if (!esClaveValida) {
			errorNuevaClave = 'La nueva contraseña debe cumplir los 4 requisitos.';
			return;
		}
		if (claveActual === nuevaClave) {
			errorNuevaClave = 'La nueva contraseña no puede ser igual a la actual.';
			return;
		}

		guardando = true;
		const res = await api.post('/auth/change-password', {
			currentPassword: claveActual,
			newPassword: nuevaClave
		});
		guardando = false;

		if (res.success) {
			claveActual = '';
			nuevaClave = '';
			mensajeExito = 'Tu contraseña se actualizó.';
			toast.success('Contraseña actualizada.');
			return;
		}

		if (res.code === 'incorrecta') {
			errorClaveActual = res.error || 'La contraseña actual no es correcta.';
			return;
		}
		if (res.code === 'misma') {
			errorNuevaClave = res.error || 'La nueva contraseña no puede ser igual a la actual.';
			return;
		}
		errorFormulario = res.error || 'No se pudo actualizar la contraseña.';
	}
</script>

<svelte:head>
	<title>Mi perfil - DUA-Conecta</title>
</svelte:head>

<main class="contenedor pagina-perfil">
	<header class="encabezado">
		<h1>Mi perfil</h1>
		<p class="ayuda">Consulta tus datos de acceso.</p>
	</header>

	<div class="rejilla-perfil">
		<section class="hoja bloque">
			<h2>Datos de tu cuenta</h2>
			<dl class="datos">
				<div>
					<dt>Nombre</dt>
					<dd>{$user?.name || 'Sin nombre'}</dd>
				</div>
				<div>
					<dt>Correo electrónico</dt>
					<dd>{$user?.email || 'Cargando correo…'}</dd>
				</div>
			</dl>
		</section>

		{#if $user?.hasPassword === false}
			<section class="hoja bloque">
				<h2>Acceso con Google</h2>
				<p class="ayuda">Entras con tu cuenta de Google, así que no hay contraseña que cambiar.</p>
			</section>
		{:else}
		<section class="hoja bloque">
			<h2>Cambiar contraseña</h2>
			<p class="ayuda descripcion">
				Escribe tu contraseña actual y luego la nueva siguiendo los cuatro requisitos.
			</p>

			{#if mensajeExito}
				<p class="aviso-exito" role="status">{mensajeExito}</p>
			{/if}

			<FormularioNuevaClave
				idCampo="nueva-clave-perfil"
				etiqueta="Nueva contraseña"
				textoBoton="Cambiar contraseña"
				cargando={guardando}
				{errorFormulario}
				errorCampo={errorNuevaClave}
				bind:nuevaClave
				bind:esValida={esClaveValida}
				alEnviar={cambiarClave}
			>
				{#snippet antesDelCampo()}
					<PasswordField
						id="clave-actual"
						label="Contraseña actual"
						bind:value={claveActual}
						autocomplete="current-password"
						error={errorClaveActual}
						required
					/>
				{/snippet}
			</FormularioNuevaClave>
		</section>
		{/if}
	</div>
</main>

<style>
	.pagina-perfil {
		padding-block: var(--e-6) var(--e-8);
	}

	.encabezado {
		padding-bottom: var(--e-5);
		margin-bottom: var(--e-6);
		border-bottom: 1px solid var(--linea);
	}

	.encabezado .ayuda {
		margin-top: var(--e-2);
		font-size: var(--t-base);
	}

	.rejilla-perfil {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr);
		align-items: start;
		gap: var(--e-6);
	}

	.bloque {
		padding: var(--e-6);
	}

	.datos {
		display: grid;
		gap: var(--e-4);
		margin: var(--e-5) 0 0;
	}

	dt {
		color: var(--tinta-suave);
		font-size: var(--t-menor);
		font-weight: 700;
	}

	dd {
		margin: var(--e-1) 0 0;
		font-size: var(--t-medio);
		overflow-wrap: anywhere;
	}

	.descripcion {
		margin-top: var(--e-2);
		margin-bottom: var(--e-5);
	}

	.aviso-exito {
		margin-bottom: var(--e-4);
		padding: var(--e-3) var(--e-4);
		border-radius: var(--radio);
		background: var(--pizarra-claro);
		color: var(--pizarra);
		font-weight: 700;
	}

	@media (max-width: 760px) {
		.rejilla-perfil {
			grid-template-columns: minmax(0, 1fr);
		}

		.bloque {
			padding: var(--e-5) var(--e-4);
		}
	}
</style>
