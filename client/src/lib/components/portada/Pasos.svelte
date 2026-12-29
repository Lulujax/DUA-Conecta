<script lang="ts">
	const PASOS = [
		{
			titulo: 'Elige tu plantilla',
			texto: 'Explora la biblioteca de recursos pedagógicos por nombre o por área.'
		},
		{
			titulo: 'Personaliza',
			texto: 'Cambia palabras, colores y letra, y suma el personaje favorito de tu estudiante. ¡La magia sucede aquí!'
		},
		{
			titulo: 'Descarga y sorprende',
			texto: 'Obtén un PDF listo para usar y observa cómo se ilumina el rostro de tu estudiante.'
		}
	];
</script>

<section id="pasos" class="contenedor">
	<h2>Tu próxima actividad increíble en 3 pasos</h2>
	<ol>
		{#each PASOS as paso, indice (paso.titulo)}
			<li>
				<span class="numero" aria-hidden="true">{indice + 1}</span>
				<h3>{paso.titulo}</h3>
				<p>{paso.texto}</p>
			</li>
		{/each}
	</ol>
</section>

<style>
	section {
		padding-block: var(--e-8);
	}

	h2 {
		font-size: var(--t-seccion);
	}

	ol {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		margin: var(--e-6) 0 0;
		padding: 0;
		list-style: none;
	}

	li {
		position: relative;
		padding-right: var(--e-6);
	}

	li:not(:last-child)::before {
		content: '';
		position: absolute;
		top: 27px;
		left: 56px;
		right: 0;
		border-top: 3px dashed var(--border-color);
	}

	.numero {
		position: relative;
		display: grid;
		place-items: center;
		width: 56px;
		height: 56px;
		border-radius: 50%;
		background: var(--fondo-boton);
		color: var(--texto-boton);
		font-family: var(--letra-titulo);
		font-size: var(--t-grande);
		font-weight: 700;
		line-height: 1;
	}

	h3 {
		margin-top: var(--e-4);
	}

	p {
		max-width: 34ch;
		margin-top: var(--e-2);
	}

	@media (max-width: 760px) {
		ol {
			grid-template-columns: minmax(0, 1fr);
		}

		li {
			padding: 0 0 var(--e-6) calc(56px + var(--e-4));
		}

		li:last-child {
			padding-bottom: 0;
		}

		li:not(:last-child)::before {
			top: 56px;
			bottom: 0;
			left: 26px;
			right: auto;
			border-top: 0;
			border-left: 3px dashed var(--border-color);
		}

		.numero {
			position: absolute;
			top: 0;
			left: 0;
		}

		h3 {
			margin-top: 0;
			padding-top: var(--e-3);
		}
	}
</style>
