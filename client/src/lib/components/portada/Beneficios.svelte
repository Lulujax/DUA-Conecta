<script lang="ts">
	import WandSparkles from '@lucide/svelte/icons/wand-sparkles';
	import Heart from '@lucide/svelte/icons/heart';
	import Printer from '@lucide/svelte/icons/printer';

	const BENEFICIOS = [
		{
			titulo: 'Creación mágica',
			texto: 'Transforma una plantilla en una actividad personalizada con un par de clics: textos, dibujos, colores y tamaño de letra.',
			icono: WandSparkles,
			tono: 'turquesa',
			imagen: '/miniaturas/dado.webp'
		},
		{
			titulo: 'Conexión emocional',
			texto: 'Pon los personajes favoritos de tus estudiantes en la hoja para capturar su atención.',
			icono: Heart,
			tono: 'coral',
			imagen: '/miniaturas/lupa.webp'
		},
		{
			titulo: 'Calidad profesional',
			texto: 'Genera un PDF de alta calidad, listo para imprimir. Luce como un diseñador experto sin serlo.',
			icono: Printer,
			tono: 'amarillo',
			imagen: '/miniaturas/bingo.webp'
		}
	];
</script>

<section id="beneficios" class="contenedor">
	<h2>Diseñado para ti, pensado para ellos</h2>
	<p class="entrada-texto">Convertimos los mayores desafíos en tus nuevas fortalezas.</p>
	<ul>
		{#each BENEFICIOS as beneficio (beneficio.titulo)}
			<li class={beneficio.tono}>
				<span class="icono"><beneficio.icono size={26} aria-hidden="true" /></span>
				<h3>{beneficio.titulo}</h3>
				<p>{beneficio.texto}</p>
				<div class="asomo">
					<img src={beneficio.imagen} alt="" width="520" height="736" loading="lazy" />
				</div>
			</li>
		{/each}
	</ul>
</section>

<style>
	section {
		padding-block: var(--e-7) var(--e-8);
	}

	h2 {
		font-size: var(--t-seccion);
	}

	.entrada-texto {
		margin-top: var(--e-3);
		font-size: var(--t-medio);
	}

	ul {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--e-5);
		margin: var(--e-6) 0 0;
		padding: 0;
		list-style: none;
	}

	li {
		--suave: var(--accent-1-light);
		--fuerte: var(--accent-1-dark);
		display: flex;
		flex-direction: column;
		overflow: hidden;
		padding: var(--e-6) var(--e-6) 0;
		border-radius: var(--radio-grande);
		background: var(--suave);
	}

	.coral {
		--suave: var(--accent-2-light);
		--fuerte: var(--accent-2-dark);
	}

	.amarillo {
		--suave: var(--accent-3-light);
		--fuerte: var(--accent-3-dark);
	}

	.icono {
		display: grid;
		place-items: center;
		width: 52px;
		height: 52px;
		border-radius: 16px;
		background: var(--fuerte);
		color: #3d246c;
	}

	h3 {
		margin-top: var(--e-4);
	}

	li p {
		margin-top: var(--e-2);
	}

	.asomo {
		height: 190px;
		margin-top: auto;
		padding-top: var(--e-5);
	}

	.asomo img {
		display: block;
		width: 78%;
		height: auto;
		margin-inline: auto;
		border-radius: var(--radio) var(--radio) 0 0;
		box-shadow: var(--sombra-flotante);
	}

	@media (max-width: 860px) {
		ul {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
