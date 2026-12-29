<script lang="ts">
	import PaginaSitio from '$lib/components/sitio/PaginaSitio.svelte';

	const PREGUNTAS = [
		{
			pregunta: '¿Es gratuito usar DUA-Conecta?',
			respuesta:
				'Sí. Las plantillas, el banco de ideas y el editor disponibles actualmente son de acceso gratuito.'
		},
		{
			pregunta: '¿Puedo usar mis propias imágenes?',
			respuesta:
				'Sí. En el editor puedes subir imágenes desde tu dispositivo o buscar fotografías en el buscador integrado de Pixabay y Pexels.'
		},
		{
			pregunta: '¿Se guardan las actividades que adapto?',
			respuesta:
				'Sí. Con tu cuenta iniciada, puedes guardar tus actividades en la sección «Mis actividades» para volver a abrirlas, modificarlas o descargarlas cuando las necesites.'
		},
		{
			pregunta: '¿En qué formato se descargan las actividades?',
			respuesta: 'Todas las actividades se descargan en PDF tamaño carta, listas para imprimir.'
		},
		{
			pregunta: '¿Qué hago si olvido mi contraseña?',
			respuesta:
				'En la pantalla de inicio de sesión elige «¿Olvidaste tu contraseña?», escribe tu correo electrónico y sigue el enlace que te llegará para definir una contraseña nueva.'
		}
	] as const;
</script>

<PaginaSitio
	titulo="Preguntas frecuentes"
	entrada="Respuestas directas sobre cómo funciona DUA-Conecta."
>
	<div class="lista-preguntas">
		{#each PREGUNTAS as item (item.pregunta)}
			<details class="hoja pregunta">
				<summary>{item.pregunta}</summary>
				<p>{item.respuesta}</p>
			</details>
		{/each}
	</div>
</PaginaSitio>

<style>
	.lista-preguntas {
		display: grid;
		gap: var(--e-4);
	}

	.pregunta {
		padding: var(--e-4) var(--e-5);
	}

	summary {
		display: flex;
		align-items: center;
		min-height: 44px;
		font-family: var(--letra-titulo);
		font-size: var(--t-medio);
		font-weight: 700;
		cursor: pointer;
	}

	summary:hover {
		color: var(--boligrafo-fuerte);
	}

	p {
		margin-top: var(--e-3);
		padding-top: var(--e-3);
		border-top: 1px solid var(--linea);
	}
</style>
