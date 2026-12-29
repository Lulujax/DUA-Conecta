<script lang="ts">
	import { TESIS } from '$lib/tesis';
</script>

<section id="testimonios" class="contenedor">
	<figure>
		<h2>Lo que dicen los docentes</h2>
		<blockquote>
			«DUA-Conecta ha revolucionado mi aula. Lo que antes era una lucha constante para adaptar materiales, ahora es
			un proceso creativo y rápido. Mis alumnos están más motivados y yo tengo más tiempo para ellos.»
		</blockquote>
		<figcaption>
			<strong>Profesor Jhoan Bolivar</strong>
			<span>Orientador del Liceo de Tecnología Industrial</span>
		</figcaption>
	</figure>
	<div class="tesis">
		<h2>Primero fue una tesis</h2>
		<p>
			{TESIS.autora}, {TESIS.oficioAutora}, investigó cómo atender a estudiantes con NEE en ese mismo liceo. DUA-Conecta
			es el recurso digital que salió de ahí.
		</p>
		<a href="/tesis">Conoce la historia</a>
	</div>
</section>

<style>
	section {
		display: grid;
		grid-template-columns: minmax(0, 1.7fr) minmax(0, 1fr);
		gap: var(--e-5);
		padding-block: 0 var(--e-8);
	}

	figure,
	.tesis {
		margin: 0;
		padding: var(--e-7);
		border-radius: var(--radio-grande);
	}

	figure {
		display: flex;
		flex-direction: column;
		background: linear-gradient(135deg, #8667c8, #3d246c);
		color: #ffffff;
	}

	h2 {
		font-size: var(--t-grande);
	}

	blockquote {
		margin: var(--e-5) 0 var(--e-6);
		font-family: var(--letra-titulo);
		font-size: clamp(1.25rem, 1.05rem + 0.9vw, 1.625rem);
		line-height: 1.5;
	}

	figcaption {
		display: grid;
		margin-top: auto;
	}

	.tesis {
		padding: var(--e-6);
		background: var(--accent-3-light);
	}

	.tesis p {
		margin-top: var(--e-4);
	}

	.tesis a {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		margin-top: var(--e-4);
		color: var(--tinta);
		font-weight: 700;
	}

	@media (max-width: 860px) {
		section {
			grid-template-columns: minmax(0, 1fr);
		}

		figure {
			padding: var(--e-6) var(--e-5);
		}
	}
</style>
