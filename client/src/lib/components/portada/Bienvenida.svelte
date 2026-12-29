<script lang="ts">
	import { TESIS } from '$lib/tesis';
</script>

<section class="contenedor">
	<div class="texto">
		<p class="dedicatoria">Para los héroes del salón de clases</p>
		<h1>Convierte la educación en una aventura</h1>
		<p class="entrada-texto">
			Crea en minutos material didáctico que tus estudiantes con necesidades educativas especiales (NEE) amarán.
			Usa plantillas pedagógicas y los dibujos de sus personajes favoritos.
		</p>
		<div class="acciones">
			<a href="/register" class="boton boton-grande">Empieza a crear ahora</a>
			<a href="#plantillas" class="boton boton-secundario boton-grande">Ver plantillas</a>
		</div>
		<p class="autora">
			Nació de la tesis de <a href="/tesis">{TESIS.autora}</a>, {TESIS.oficioAutora}.
		</p>
	</div>
	<div class="escena">
		<img
			class="aula"
			src="/miniaturas/portada-aula.webp"
			alt="Una profesora y su estudiante, en silla de ruedas, trabajan juntos una actividad en una tableta."
			width="1024"
			height="1024"
			fetchpriority="high"
		/>
		<img
			class="actividad"
			src="/miniaturas/monstruo.webp"
			alt="Actividad impresa: El Monstruo de las Emociones."
			width="520"
			height="736"
		/>
	</div>
</section>

<style>
	section {
		display: grid;
		grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
		align-items: center;
		gap: var(--e-7);
		padding-block: var(--e-7) var(--e-8);
	}

	.dedicatoria {
		display: inline-block;
		margin-bottom: var(--e-4);
		padding: var(--e-2) var(--e-4);
		border-radius: var(--radio-boton);
		background: var(--accent-3-light);
		font-weight: 700;
	}

	h1 {
		font-size: var(--t-portada);
		line-height: 1.12;
		letter-spacing: -0.015em;
	}

	.entrada-texto {
		max-width: 48ch;
		margin-top: var(--e-5);
		font-size: var(--t-medio);
	}

	.acciones {
		display: flex;
		flex-wrap: wrap;
		gap: var(--e-3);
		margin-top: var(--e-6);
	}

	.autora {
		margin-top: var(--e-5);
	}

	.escena {
		position: relative;
		max-width: 520px;
		margin-inline: auto;
		padding: 0 var(--e-6) var(--e-6) 0;
	}

	.aula {
		display: block;
		width: 100%;
		height: auto;
		border-radius: 65% 35% 55% 45% / 48% 45% 55% 52%;
	}

	.actividad {
		position: absolute;
		right: 0;
		bottom: 0;
		width: 34%;
		height: auto;
		border: 6px solid var(--bg-card);
		border-radius: var(--radio);
		box-shadow: var(--sombra-flotante);
		transform: rotate(5deg);
	}

	@media (max-width: 860px) {
		section {
			grid-template-columns: minmax(0, 1fr);
			gap: var(--e-6);
			padding-block: var(--e-6) var(--e-7);
		}
	}
</style>
