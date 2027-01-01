<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import Menu from '@lucide/svelte/icons/menu';
	import X from '@lucide/svelte/icons/x';
	import Marca from '$lib/components/marca/Marca.svelte';
	import BotonTema from '$lib/components/ui/BotonTema.svelte';
	import { user } from '$lib/stores/auth';

	let menuAbierto = $state(false);

	function cerrarMenu(): void {
		menuAbierto = false;
	}

	afterNavigate(cerrarMenu);

	function manejarTecla(evento: KeyboardEvent): void {
		if (evento.key === 'Escape') cerrarMenu();
	}
</script>

<svelte:window onkeydown={manejarTecla} />

<header>
	<div class="contenedor fila">
		<Marca />
		<nav id="menu-sitio" aria-label="Secciones" class:abierto={menuAbierto}>
			<a href="/#beneficios" onclick={cerrarMenu}>Beneficios</a>
			<a href="/#plantillas" onclick={cerrarMenu}>Plantillas</a>
			<a href="/#pasos" onclick={cerrarMenu}>Pasos</a>
			<a href="/#testimonios" onclick={cerrarMenu}>Testimonios</a>
			<a href="/tesis" onclick={cerrarMenu}>La tesis</a>
			<div class="extras">
				<BotonTema />
				{#if !$user}
					<a href="/register" class="boton">Registrarse gratis</a>
				{/if}
			</div>
		</nav>
		<div class="acceso">
			<span class="tema"><BotonTema /></span>
			{#if $user}
				<a href="/dashboard" class="boton">Ir a mi panel</a>
			{:else}
				<a href="/login" class="entrar">Iniciar sesión</a>
				<a href="/register" class="boton registro">Registrarse gratis</a>
			{/if}
			<button
				type="button"
				class="boton-icono boton-menu"
				aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
				aria-expanded={menuAbierto}
				aria-controls="menu-sitio"
				onclick={() => (menuAbierto = !menuAbierto)}
			>
				{#if menuAbierto}
					<X size={24} aria-hidden="true" />
				{:else}
					<Menu size={24} aria-hidden="true" />
				{/if}
			</button>
		</div>
	</div>
</header>

<style>
	header {
		position: sticky;
		top: 0;
		z-index: 50;
		border-bottom: 1px solid var(--linea);
		background: var(--hoja);
	}

	.fila {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--e-4);
		padding-block: calc(var(--e-2) + env(safe-area-inset-top)) var(--e-2);
	}

	nav {
		display: flex;
		gap: var(--e-5);
	}

	nav > a,
	.entrar {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		color: var(--tinta);
		text-decoration: none;
	}

	nav > a:hover,
	.entrar:hover {
		text-decoration: underline;
		text-decoration-thickness: 2px;
	}

	.entrar {
		white-space: nowrap;
	}

	.acceso {
		display: flex;
		align-items: center;
		gap: var(--e-4);
	}

	.tema {
		display: contents;
	}

	.extras,
	.boton-menu {
		display: none;
	}

	@media (max-width: 1080px) {
		nav {
			display: none;
		}
	}

	@media (max-width: 520px) {
		.fila {
			padding-inline: var(--e-4);
			gap: var(--e-2);
		}

		.acceso {
			gap: var(--e-3);
		}

		.acceso .boton {
			padding-inline: var(--e-3);
			font-size: var(--t-menor);
			white-space: nowrap;
		}

		.acceso .registro {
			display: none;
		}
	}

	@media (max-width: 900px) {
		.tema {
			display: none;
		}

		.boton-menu {
			display: inline-grid;
			flex-shrink: 0;
		}

		nav {
			position: absolute;
			top: 100%;
			right: 0;
			left: 0;
			flex-direction: column;
			gap: 0;
			max-height: calc(100dvh - 4rem);
			padding: var(--e-2) var(--e-5) var(--e-5);
			overflow-y: auto;
			border-block: 1px solid var(--linea);
			background: var(--hoja);
			box-shadow: var(--sombra-flotante);
		}

		nav.abierto {
			display: flex;
		}

		nav > a {
			min-height: 48px;
			border-bottom: 1px solid var(--linea);
			font-weight: 700;
		}

		.extras {
			display: flex;
			align-items: center;
			gap: var(--e-3);
			padding-top: var(--e-4);
		}

		.extras .boton {
			flex: 1;
		}
	}
</style>
