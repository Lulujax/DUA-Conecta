<script lang="ts">
	let { texto = 'Preparando la actividad…' } = $props<{ texto?: string }>();
</script>

<div class="contenedor">
	<p class="cargando" role="status">{texto}</p>
</div>
