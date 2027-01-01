<script lang="ts">
	import { TESIS } from '$lib/tesis';

	const GRUPOS = [
		{
			titulo: 'Servicio',
			enlaces: [
				{ texto: 'Beneficios', destino: '/#beneficios' },
				{ texto: 'Cómo funciona', destino: '/#pasos' },
				{ texto: 'Testimonios', destino: '/#testimonios' },
				{ texto: 'La tesis', destino: '/tesis' }
			]
		},
		{
			titulo: 'Recursos',
			enlaces: [
				{ texto: 'Manual de uso', destino: '/recursos/manual' },
				{ texto: 'Preguntas frecuentes', destino: '/recursos/faq' },
				{ texto: 'Contacto', destino: '/contacto' }
			]
		},
		{
			titulo: 'Legal',
			enlaces: [
				{ texto: 'Términos del servicio', destino: '/legal/terminos' },
				{ texto: 'Política de privacidad', destino: '/legal/privacidad' }
			]
		}
	];
</script>

<footer>
	<div class="contenedor rejilla">
		<div class="credito">
			<p class="nombre">DUA-Conecta</p>
			<p>Experiencias de aprendizaje significativas para cada estudiante.</p>
			<p>Nació de la tesis de <a href="/tesis">{TESIS.autora}</a>. Programado por {TESIS.desarrollador}.</p>
		</div>
		{#each GRUPOS as grupo (grupo.titulo)}
			<nav aria-label={grupo.titulo}>
				<h2>{grupo.titulo}</h2>
				<ul>
					{#each grupo.enlaces as enlace (enlace.destino)}
						<li><a href={enlace.destino}>{enlace.texto}</a></li>
					{/each}
				</ul>
			</nav>
		{/each}
	</div>
</footer>

<style>
	footer {
		background: var(--pizarra);
		color: var(--tiza);
	}

	.rejilla {
		display: grid;
		grid-template-columns: 2fr 1fr 1.2fr 1.2fr;
		gap: var(--e-6);
		padding-block: var(--e-7);
	}

	.credito {
		display: grid;
		align-content: start;
		gap: var(--e-3);
		max-width: 38ch;
	}

	.nombre {
		font-family: var(--letra-titulo);
		font-size: var(--t-medio);
		font-weight: 700;
	}

	h2 {
		font-size: var(--t-base);
	}

	ul {
		margin: var(--e-2) 0 0;
		padding: 0;
		list-style: none;
	}

	a {
		color: inherit;
	}

	a:hover {
		color: var(--accent-3-dark);
	}

	a:focus-visible {
		outline-color: var(--accent-3-dark);
	}

	li a {
		display: inline-flex;
		align-items: center;
		min-height: 40px;
		text-decoration: none;
	}

	li a:hover {
		text-decoration: underline;
	}

	@media (max-width: 860px) {
		.rejilla {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.credito {
			grid-column: 1 / -1;
		}
	}

	@media (max-width: 860px) {
		footer {
			padding-bottom: env(safe-area-inset-bottom);
		}

		li a {
			min-height: 44px;
			line-height: 1.3;
		}
	}
</style>
