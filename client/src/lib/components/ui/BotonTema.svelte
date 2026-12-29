<script lang="ts">
	import Moon from '@lucide/svelte/icons/moon';
	import Sun from '@lucide/svelte/icons/sun';
	import { estadoTema } from '$lib/stores/estadoTema.svelte';

	const etiqueta = $derived(estadoTema.actual === 'light' ? 'Usar tema oscuro' : 'Usar tema claro');
</script>

<button class="boton-icono" onclick={estadoTema.alternar} title={etiqueta} aria-label={etiqueta}>
	{#if estadoTema.actual === 'light'}<Moon size={20} aria-hidden="true" />{:else}<Sun size={20} aria-hidden="true" />{/if}
</button>
