<script lang="ts">
	import { user } from '$lib/stores/auth';
	import { PLANTILLAS_MUESTRA } from '$lib/plantillas/muestras';
</script>

<section id="plantillas">
	<div class="contenedor">
		<h2>Plantillas listas para empezar</h2>
		<p class="entrada-texto">
			En español y en inglés, para trabajar conducta, matemáticas y lectoescritura. Estas son algunas.
		</p>
		<ul>
			{#each PLANTILLAS_MUESTRA as plantilla (plantilla.nombre)}
				<li>
					<img src={plantilla.imagen} alt="" width="520" height="736" loading="lazy" />
					<h3>{plantilla.nombre}</h3>
					<p>{plantilla.area}</p>
				</li>
			{/each}
		</ul>
		<a href={$user ? '/dashboard/plantillas' : '/register'} class="boton boton-secundario">
			{$user ? 'Ver todas las plantillas' : 'Crea tu cuenta para verlas todas'}
		</a>
	</div>
</section>

<style>
	section {
		padding-block: var(--e-8);
		background: var(--bg-section);
	}

	h2 {
		font-size: var(--t-seccion);
	}

	.entrada-texto {
		max-width: 60ch;
		margin-top: var(--e-3);
		font-size: var(--t-medio);
	}

	ul {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: var(--e-6) var(--e-5);
		margin: var(--e-6) 0;
		padding: 0;
		list-style: none;
	}

	img {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 520 / 620;
		border: 1px solid var(--linea);
		border-radius: var(--radio);
		object-fit: cover;
		object-position: top;
	}

	h3 {
		margin-top: var(--e-3);
		font-size: var(--t-base);
	}

	@media (max-width: 860px) {
		ul {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: var(--e-5) var(--e-4);
		}
	}
</style>
