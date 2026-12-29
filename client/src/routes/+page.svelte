<script lang="ts">
	import EncabezadoSitio from '$lib/components/sitio/EncabezadoSitio.svelte';
	import PieSitio from '$lib/components/sitio/PieSitio.svelte';
	import Bienvenida from '$lib/components/portada/Bienvenida.svelte';
	import Beneficios from '$lib/components/portada/Beneficios.svelte';
	import Plantillas from '$lib/components/portada/Plantillas.svelte';
	import Pasos from '$lib/components/portada/Pasos.svelte';
	import Testimonio from '$lib/components/portada/Testimonio.svelte';
	import Invitacion from '$lib/components/portada/Invitacion.svelte';
</script>

<svelte:head>
	<title>DUA-Conecta: actividades imprimibles para el aula inclusiva</title>
	<meta
		name="description"
		content="Elige, adapta e imprime actividades para todo el grupo, con atención a estudiantes con necesidades educativas especiales. Basado en el Diseño Universal para el Aprendizaje."
	/>
</svelte:head>

<EncabezadoSitio />
<main>
	<Bienvenida />
	<Beneficios />
	<Plantillas />
	<Pasos />
	<Testimonio />
	<Invitacion />
</main>
<PieSitio />
