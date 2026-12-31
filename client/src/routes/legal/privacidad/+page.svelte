<script lang="ts">
	import PaginaSitio from '$lib/components/sitio/PaginaSitio.svelte';
</script>

<PaginaSitio
	titulo="Política de privacidad"
	entrada="Última actualización: 29 de diciembre de 2026"
>
	<article class="documento">
		<section>
			<h2>1. Introducción</h2>
			<p>
				Tu privacidad es importante. Esta política explica de manera simple y transparente qué
				hacemos con tus datos en DUA-Conecta.
			</p>
		</section>

		<section>
			<h2>2. Datos que recopilamos</h2>
			<ul>
				<li>
					<strong>Cuenta:</strong> tu nombre, correo electrónico y contraseña, guardada de forma
					cifrada.
				</li>
				<li>
					<strong>Entrar con Google:</strong> si usas ese botón, Google nos entrega tu nombre, tu
					correo y un identificador de tu cuenta. No vemos tu contraseña de Google ni tus archivos.
				</li>
				<li>
					<strong>Actividades:</strong> los nombres y personalizaciones que guardas en tus actividades.
					Recomendamos usar solo nombres de pila.
				</li>
				<li>
					<strong>Sesión:</strong> guardamos los datos de tu sesión en el almacenamiento local del
					navegador para mantenerla abierta.
				</li>
			</ul>
		</section>

		<section>
			<h2>3. Uso de la información</h2>
			<p>Solo usamos tus datos para:</p>
			<ul>
				<li>Darte acceso a tu cuenta y guardar tu trabajo.</li>
				<li>Generar los archivos PDF que descargas.</li>
				<li>Mejorar el funcionamiento de la plataforma.</li>
			</ul>
			<p><strong>Nunca vendemos tus datos a terceros.</strong></p>
		</section>

		<section>
			<h2>4. Tus derechos</h2>
			<p>
				Eres dueño de tu información. Puedes pedirnos que borremos tu cuenta y todos tus datos en
				cualquier momento a través de la página de <a href="/contacto">contacto</a>.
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
