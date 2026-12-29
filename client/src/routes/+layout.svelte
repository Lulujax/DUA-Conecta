<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import { user } from '$lib/stores/auth';
	import { estadoTema } from '$lib/stores/estadoTema.svelte';
	import Toaster from '$lib/components/ui/Toaster.svelte';

	let { children } = $props();

	onMount(() => {
		estadoTema.iniciar();
		user.checkAuth();
	});
</script>

{@render children()}
<Toaster />
