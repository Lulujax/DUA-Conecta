<script lang="ts">
	import PaginaSitio from '$lib/components/sitio/PaginaSitio.svelte';

	const CORREO_SOPORTE = 'soporte@dua-conecta.com';

	let asunto = $state('');
	let mensaje = $state('');
	let errorAsunto = $state('');
	let errorMensaje = $state('');

	function abrirCorreo(evento: SubmitEvent): void {
		evento.preventDefault();
		errorAsunto = '';
		errorMensaje = '';

		const asuntoLimpio = asunto.trim();
		const mensajeLimpio = mensaje.trim();
		let hayError = false;

		if (asuntoLimpio.length === 0) {
			errorAsunto = 'Escribe el asunto de tu mensaje.';
			hayError = true;
		}
		if (mensajeLimpio.length === 0) {
			errorMensaje = 'Escribe tu mensaje antes de abrir el correo.';
			hayError = true;
		}
		if (hayError) {
			return;
		}

		window.location.href = `mailto:${CORREO_SOPORTE}?subject=${encodeURIComponent(asuntoLimpio)}&body=${encodeURIComponent(mensajeLimpio)}`;
	}
</script>

<PaginaSitio
	titulo="Contacto"
	entrada="¿Tienes alguna duda o sugerencia? Escríbenos y te responderemos por correo."
>
	<section class="hoja bloque-contacto">
		<p class="correo-directo">
			Correo de contacto: <a href="mailto:{CORREO_SOPORTE}">{CORREO_SOPORTE}</a>
		</p>

		<form class="formulario" onsubmit={abrirCorreo} novalidate>
			<div class="campo">
				<label for="asunto-contacto">Asunto</label>
				<input
					id="asunto-contacto"
					class="entrada"
					type="text"
					bind:value={asunto}
					placeholder="Por ejemplo: duda sobre una plantilla"
					required
					aria-invalid={errorAsunto ? 'true' : undefined}
					aria-describedby={errorAsunto ? 'asunto-contacto-error' : undefined}
				/>
				{#if errorAsunto}
					<p id="asunto-contacto-error" class="mensaje-error" role="alert">{errorAsunto}</p>
				{/if}
			</div>

			<div class="campo">
				<label for="mensaje-contacto">Mensaje</label>
				<textarea
					id="mensaje-contacto"
					class="entrada"
					rows="5"
					bind:value={mensaje}
					placeholder="Cuéntanos cómo podemos ayudarte"
					required
					aria-invalid={errorMensaje ? 'true' : undefined}
					aria-describedby={errorMensaje ? 'mensaje-contacto-error' : undefined}
				></textarea>
				{#if errorMensaje}
					<p id="mensaje-contacto-error" class="mensaje-error" role="alert">{errorMensaje}</p>
				{/if}
			</div>

			<div class="acciones">
				<button type="submit" class="boton">Abrir correo</button>
				<p class="ayuda">Se abrirá tu aplicación de correo con el mensaje preparado.</p>
			</div>
		</form>
	</section>
</PaginaSitio>

<style>
	.bloque-contacto {
		display: grid;
		gap: var(--e-5);
		padding: var(--e-6);
		padding-left: calc(2rem + var(--e-5));
		border-radius: var(--radio-grande);
	}

	.correo-directo {
		overflow-wrap: anywhere;
	}

	.formulario {
		display: grid;
		gap: var(--e-4);
	}

	textarea.entrada {
		min-height: 8rem;
		resize: vertical;
	}

	.acciones {
		display: grid;
		justify-items: start;
		gap: var(--e-2);
	}

	@media (max-width: 480px) {
		.bloque-contacto {
			padding: var(--e-5) var(--e-4);
		}
	}
</style>
