<script lang="ts">
	import type { Snippet } from 'svelte';
	import { browser } from '$app/environment';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import EncabezadoPanel from '$lib/components/panel/EncabezadoPanel.svelte';
	import Loader from '$lib/components/ui/Loader.svelte';
	import { isAuthLoading, user } from '$lib/stores/auth';

	let { children } = $props<{ children: Snippet }>();

	$effect(() => {
		if (!browser || $isAuthLoading) return;
		if (!$user && page.url.pathname.startsWith('/dashboard')) {
			goto('/login');
		}
	});
</script>

{#if $isAuthLoading}
	<Loader texto="Comprobando tu sesión…" />
{:else if $user}
	<div class="panel">
		<EncabezadoPanel />
		{@render children()}
	</div>
{/if}

<style>
	.panel {
		min-height: 100dvh;
	}
</style>
