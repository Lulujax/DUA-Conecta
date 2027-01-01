<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import LogOut from '@lucide/svelte/icons/log-out';
	import Menu from '@lucide/svelte/icons/menu';
	import X from '@lucide/svelte/icons/x';
	import Marca from '$lib/components/marca/Marca.svelte';
	import BotonTema from '$lib/components/ui/BotonTema.svelte';
	import { user } from '$lib/stores/auth';

	const ENLACES = [
		{ destino: '/dashboard', texto: 'Inicio' },
		{ destino: '/dashboard/plantillas', texto: 'Plantillas' },
		{ destino: '/dashboard/ideas', texto: 'Banco de ideas' },
		{ destino: '/dashboard/actividades', texto: 'Mis actividades' },
		{ destino: '/dashboard/perfil', texto: 'Mi perfil' }
	] as const;

	let menuAbierto = $state(false);

	afterNavigate(() => {
		menuAbierto = false;
	});

	function esPaginaActual(destino: string): boolean {
		const ruta = page.url.pathname;
		if (destino === '/dashboard') {
			return ruta === '/dashboard';
		}
		return ruta === destino || ruta.startsWith(`${destino}/`);
	}

	function manejarTecla(evento: KeyboardEvent): void {
		if (evento.key === 'Escape' && menuAbierto) {
			menuAbierto = false;
		}
	}

	function cerrarSesion(): void {
		menuAbierto = false;
		user.logout('/');
	}
</script>

<svelte:window onkeydown={manejarTecla} />

<header class="encabezado-panel">
	<div class="contenedor barra">
		<Marca destino="/dashboard" />

		<button
			type="button"
			class="boton boton-secundario boton-menu"
			aria-expanded={menuAbierto}
			aria-controls="menu-panel"
			onclick={() => (menuAbierto = !menuAbierto)}
		>
			{#if menuAbierto}
				<X size={20} aria-hidden="true" />
			{:else}
				<Menu size={20} aria-hidden="true" />
			{/if}
			<span>Menú</span>
		</button>

		<div id="menu-panel" class="navegacion-contenedor" class:abierto={menuAbierto}>
			<nav aria-label="Menú del panel">
				<ul>
					{#each ENLACES as enlace (enlace.destino)}
						<li>
							<a
								href={enlace.destino}
								aria-current={esPaginaActual(enlace.destino) ? 'page' : undefined}
							>
								{enlace.texto}
							</a>
						</li>
					{/each}
				</ul>
			</nav>

			<BotonTema />
			<button type="button" class="boton boton-secundario salir" onclick={cerrarSesion}>
				<LogOut size={18} aria-hidden="true" />
				<span>Cerrar sesión</span>
			</button>
		</div>
	</div>
</header>

<style>
	.encabezado-panel {
		position: sticky;
		top: 0;
		z-index: 50;
		border-bottom: 1px solid var(--linea);
		background: var(--hoja);
	}

	.barra {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--e-4);
		padding-block: calc(var(--e-2) + env(safe-area-inset-top)) var(--e-2);
	}

	.boton-menu {
		display: none;
		padding-inline: var(--e-3);
	}

	.navegacion-contenedor {
		display: flex;
		align-items: center;
		gap: var(--e-4);
	}

	ul {
		display: flex;
		align-items: center;
		gap: var(--e-1);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	nav a {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		padding: var(--e-2) var(--e-3);
		border-radius: var(--radio);
		color: var(--tinta);
		font-weight: 700;
		text-decoration: none;
		white-space: nowrap;
	}

	nav a:hover {
		background: var(--boligrafo-claro);
		color: var(--boligrafo-fuerte);
	}

	nav a[aria-current='page'] {
		background: var(--resaltador);
		color: var(--tinta);
	}

	.salir {
		padding-inline: var(--e-4);
		white-space: nowrap;
	}

	@media (max-width: 1099px) {
		.barra {
			flex-wrap: wrap;
		}

		.boton-menu {
			display: inline-flex;
		}

		.navegacion-contenedor {
			display: none;
			width: 100%;
			flex-wrap: wrap;
			gap: var(--e-3);
			max-height: calc(100dvh - 4rem);
			overflow-y: auto;
			padding: var(--e-3) 0 var(--e-4);
			border-top: 1px solid var(--linea);
		}

		.navegacion-contenedor.abierto {
			display: flex;
		}

		nav {
			width: 100%;
		}

		ul {
			flex-direction: column;
			align-items: stretch;
			gap: var(--e-1);
		}

		nav a {
			width: 100%;
			justify-content: flex-start;
		}

		.salir {
			flex: 1;
		}
	}

	@media (max-width: 420px) {
		.barra {
			padding-inline: var(--e-4);
			gap: var(--e-2);
		}
	}
</style>
