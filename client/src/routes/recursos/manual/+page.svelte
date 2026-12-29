<script lang="ts">
	import Download from '@lucide/svelte/icons/download';
	import PaginaSitio from '$lib/components/sitio/PaginaSitio.svelte';
</script>

<PaginaSitio
	titulo="Manual de uso"
	entrada="Guía paso a paso para crear actividades, usar el editor y descargar tus actividades en PDF."
>
	<section class="hoja bloque-manual">
		<h2>Guía en PDF</h2>
		<p>
			Descarga el manual oficial de DUA-Conecta para consultar cómo elegir una plantilla, cambiar
			textos e imágenes, guardar tu trabajo y prepararlo para imprimir.
		</p>
		<div class="acciones">
			<a href="/manual.pdf" download="Manual_DUA_Conecta.pdf" class="boton">
				<Download size={20} aria-hidden="true" />
				<span>Descargar manual en PDF</span>
			</a>
			<p class="ayuda">Archivo en formato PDF.</p>
		</div>
	</section>
</PaginaSitio>

<style>
	.bloque-manual {
		display: grid;
		justify-items: start;
		gap: var(--e-4);
		padding: var(--e-6);
		padding-left: calc(2rem + var(--e-5));
		border-radius: var(--radio-grande);
	}

	.acciones {
		display: grid;
		justify-items: start;
		gap: var(--e-2);
		margin-top: var(--e-2);
	}

	@media (max-width: 480px) {
		.bloque-manual {
			padding: var(--e-5) var(--e-4);
		}
	}
</style>
