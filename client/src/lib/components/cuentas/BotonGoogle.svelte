<script lang="ts">
	import { goto } from '$app/navigation';
	import { env } from '$env/dynamic/public';
	import { api } from '$lib/api';
	import { anchoBotonGoogle, cargarGoogle } from '$lib/cuentas/google';
	import { user } from '$lib/stores/auth';
	import { toast } from '$lib/stores/toast.svelte';
	import { onMount } from 'svelte';

	let { destino, avisoTerminos = false } = $props<{ destino: string; avisoTerminos?: boolean }>();

	const idCliente = env.PUBLIC_GOOGLE_CLIENT_ID?.trim() ?? '';

	let contenedor = $state<HTMLDivElement>();
	let error = $state('');

	async function entrar(credential: string): Promise<void> {
		error = '';
		const res = await api.post('/auth/google', { credential });
		if (res.error || !res.success || !res.user || !res.token) {
			error = res.error || 'No se pudo entrar con Google.';
			return;
		}
		user.loginSuccess(res.user, res.token);
		toast.success(`Hola, ${res.user.name}.`);
		goto(destino);
	}

	onMount(() => {
		if (!idCliente) return;
		cargarGoogle()
			.then((google) => {
				if (!contenedor) return;
				google.initialize({
					client_id: idCliente,
					callback: (respuesta) => {
						if (respuesta.credential) entrar(respuesta.credential);
					}
				});
				google.renderButton(contenedor, {
					theme: document.documentElement.dataset.theme === 'dark' ? 'filled_black' : 'outline',
					size: 'large',
					text: 'continue_with',
					locale: 'es',
					width: anchoBotonGoogle(contenedor.clientWidth)
				});
			})
			.catch(() => {
				error = 'No se pudo cargar el botón de Google. Puedes usar tu correo.';
			});
	});
</script>

{#if idCliente}
	<div class="google">
		<div class="boton-google" bind:this={contenedor}></div>
		{#if error}
			<p class="mensaje-error" role="alert">{error}</p>
		{/if}
		{#if avisoTerminos}
			<p class="ayuda">
				Al continuar con Google aceptas los <a href="/legal/terminos">Términos del servicio</a> y la
				<a href="/legal/privacidad">Política de privacidad</a>.
			</p>
		{/if}
		<p class="separador"><span>o con tu correo</span></p>
	</div>
{/if}

<style>
	.google {
		display: grid;
		gap: var(--e-3);
		margin-bottom: var(--e-4);
	}

	.boton-google {
		display: flex;
		justify-content: center;
		min-height: 44px;
		color-scheme: light;
	}

	.separador {
		display: flex;
		align-items: center;
		gap: var(--e-3);
		color: var(--tinta-suave);
	}

	.separador::before,
	.separador::after {
		content: '';
		flex: 1;
		height: 1px;
		background: var(--linea);
	}
</style>
