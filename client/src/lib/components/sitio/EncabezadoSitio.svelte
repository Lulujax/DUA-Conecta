<script lang="ts">
	import Marca from '$lib/components/marca/Marca.svelte';
	import BotonTema from '$lib/components/ui/BotonTema.svelte';
	import { user } from '$lib/stores/auth';
</script>

<header>
	<div class="contenedor fila">
		<Marca />
		<nav aria-label="Secciones">
			<a href="/#beneficios">Beneficios</a>
			<a href="/#plantillas">Plantillas</a>
			<a href="/#pasos">Pasos</a>
			<a href="/#testimonios">Testimonios</a>
			<a href="/tesis">La tesis</a>
		</nav>
		<div class="acceso">
			<BotonTema />
			{#if $user}
				<a href="/dashboard" class="boton">Ir a mi panel</a>
			{:else}
				<a href="/login" class="entrar">Iniciar sesión</a>
				<a href="/register" class="boton registro">Registrarse gratis</a>
			{/if}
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
		padding-block: var(--e-2);
	}

	nav {
		display: flex;
		gap: var(--e-5);
	}

	nav a,
	.entrar {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		color: var(--tinta);
		text-decoration: none;
	}

	nav a:hover,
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
</style>
