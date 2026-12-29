<script lang="ts">
	import EncabezadoSitio from '$lib/components/sitio/EncabezadoSitio.svelte';
	import PieSitio from '$lib/components/sitio/PieSitio.svelte';
	import { PILARES, TESIS } from '$lib/tesis';
</script>

<svelte:head>
	<title>La tesis detrás de DUA-Conecta</title>
	<meta name="description" content={`La tesis de ${TESIS.autora} que dio origen a DUA-Conecta.`} />
</svelte:head>

<EncabezadoSitio />
<main>
	<header>
		<div class="contenedor">
			<div class="portada-tesis">
				<h1>{TESIS.titulo}</h1>
				<p class="autora">{TESIS.autora}</p>
				<p>{TESIS.oficioAutora}</p>
			</div>
		</div>
	</header>

	<section class="contenedor origen">
		<h2>Por qué existe</h2>
		<div>
			<p>
				A muchos docentes les faltan herramientas para atender a estudiantes con necesidades educativas
				especiales. Adaptar cada actividad a mano toma tiempo, y ese trabajo termina recargando a los
				departamentos de orientación.
			</p>
			<p>
				La tesis de {TESIS.autora} confirmó que hacía falta un recurso digital para resolverlo. DUA-Conecta es
				ese recurso: su investigación convertida en actividades que se adaptan y se imprimen.
			</p>
		</div>
	</section>

	<section class="contenedor">
		<h2>Tres ideas que puedes ver en las actividades</h2>
		<div class="pilares">
			{#each PILARES as pilar (pilar.nombre)}
				<article>
					<figure>
						<img class="hoja" src={pilar.imagen} alt="" width="520" height="736" loading="lazy" />
						<figcaption>{pilar.actividad}</figcaption>
					</figure>
					<div>
						<h3>{pilar.nombre}</h3>
						<p>{pilar.idea}</p>
						<p class="en-la-app"><strong>En la app:</strong> {pilar.enLaApp}</p>
					</div>
				</article>
			{/each}
		</div>
	</section>

	<section class="creditos">
		<div class="contenedor">
			<h2>Quiénes la hicieron posible</h2>
			<dl>
				<div>
					<dt>{TESIS.autora}</dt>
					<dd>Autora de la tesis y del fundamento pedagógico. {TESIS.oficioAutora}.</dd>
				</div>
				<div>
					<dt>{TESIS.desarrollador}</dt>
					<dd>Programación de la aplicación. {TESIS.oficioDesarrollador}.</dd>
				</div>
			</dl>
		</div>
	</section>
</main>
<PieSitio />

<style>
	header {
		padding-block: var(--e-7);
	}

	.portada-tesis {
		background: linear-gradient(135deg, #8667c8, #3d246c);
		color: #ffffff;
		padding: var(--e-7) var(--e-7);
		border-radius: var(--radio-grande);
	}

	h1 {
		font-size: clamp(1.4rem, 1.1rem + 1.4vw, 2.1rem);
		line-height: 1.35;
	}

	.autora {
		margin-top: var(--e-6);
		font-family: var(--letra-titulo);
		font-size: var(--t-grande);
		font-weight: 700;
	}

	h2 {
		font-size: var(--t-seccion);
	}

	section {
		padding-block: var(--e-7);
	}

	.origen {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
		gap: var(--e-6);
	}

	.origen p {
		max-width: var(--ancho-lectura);
		font-size: var(--t-medio);
	}

	.origen p + p {
		margin-top: var(--e-4);
	}

	.pilares {
		margin-top: var(--e-6);
	}

	article {
		display: grid;
		grid-template-columns: 200px minmax(0, 1fr);
		align-items: center;
		gap: var(--e-7);
		padding-block: var(--e-6);
		border-top: 1px solid var(--linea);
	}

	figure {
		margin: 0;
	}

	figure img {
		display: block;
		width: 100%;
		height: auto;
	}

	figcaption {
		margin-top: var(--e-2);
		color: var(--tinta-suave);
		font-size: var(--t-menor);
	}

	h3 {
		font-size: var(--t-grande);
	}

	article p {
		max-width: 60ch;
		margin-top: var(--e-3);
	}

	.en-la-app {
		padding: var(--e-3) var(--e-4);
		border-radius: var(--radio);
		background: var(--pizarra-claro);
	}

	.creditos {
		background: var(--bg-section);
	}

	dl {
		display: flex;
		flex-wrap: wrap;
		gap: var(--e-6) var(--e-8);
		margin: var(--e-6) 0 0;
	}

	dl > div {
		flex: 1 1 280px;
	}

	dt {
		font-family: var(--letra-titulo);
		font-size: var(--t-grande);
		font-weight: 700;
	}

	dd {
		max-width: 40ch;
		margin: var(--e-2) 0 0;
	}

	@media (max-width: 760px) {
		.portada-tesis {
			padding: var(--e-6) var(--e-4);
		}

		.origen,
		article {
			grid-template-columns: minmax(0, 1fr);
			gap: var(--e-4);
		}

		figure {
			width: 150px;
		}
	}
</style>
