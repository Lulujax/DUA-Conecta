<script lang="ts">
	import PaginaSitio from '$lib/components/sitio/PaginaSitio.svelte';
</script>

<PaginaSitio
	titulo="Términos del servicio"
	entrada="Última actualización: 29 de diciembre de 2026"
>
	<article class="documento">
		<section>
			<h2>1. Aceptación</h2>
			<p>
				Al registrarte y utilizar <strong>DUA-Conecta</strong>, aceptas cumplir con estos
				términos. Si no estás de acuerdo, por favor no utilices el servicio.
			</p>
		</section>

		<section>
			<h2>2. Uso aceptable</h2>
			<p>Te comprometes a usar la plataforma con fines educativos y éticos. Está prohibido:</p>
			<ul>
				<li>Subir contenido ofensivo o ilegal.</li>
				<li>Intentar dañar la seguridad del sitio.</li>
				<li>Compartir tu cuenta con terceros no autorizados.</li>
			</ul>
		</section>

		<section>
			<h2>3. Propiedad intelectual</h2>
			<p>
				Las plantillas base son propiedad de DUA-Conecta. El material educativo que tú
				personalices y generes te pertenece para su uso en el aula.
			</p>
		</section>

		<section>
			<h2>4. Responsabilidad</h2>
			<p>
				El servicio se ofrece tal cual. Trabajamos para que esté disponible, pero no nos hacemos
				responsables por interrupciones del servicio o pérdida de datos no guardados.
			</p>
		</section>
	</article>
</PaginaSitio>

<style>
	.documento {
		display: grid;
		gap: var(--e-6);
	}

	section {
		display: grid;
		gap: var(--e-3);
		padding-top: var(--e-5);
		border-top: 1px solid var(--linea);
	}

	ul {
		display: grid;
		gap: var(--e-2);
		margin: 0;
		padding-left: var(--e-5);
	}
</style>
