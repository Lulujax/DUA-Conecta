<script lang="ts">
	import Check from '@lucide/svelte/icons/check';
	import Info from '@lucide/svelte/icons/info';
	import X from '@lucide/svelte/icons/x';
	import { toast } from '$lib/stores/toast.svelte';
</script>

<div class="avisos" aria-live="polite" aria-atomic="false">
	{#each toast.toasts as aviso (aviso.id)}
		<div
			class="aviso"
			class:aviso-success={aviso.type === 'success'}
			class:aviso-error={aviso.type === 'error'}
			class:aviso-info={aviso.type === 'info'}
			role={aviso.type === 'error' ? 'alert' : 'status'}
		>
			<span class="icono" aria-hidden="true">
				{#if aviso.type === 'success'}
					<Check size={20} />
				{:else if aviso.type === 'error'}
					<X size={20} />
				{:else}
					<Info size={20} />
				{/if}
			</span>
			<p class="mensaje">{aviso.message}</p>
			<button
				type="button"
				class="boton-icono"
				onclick={() => toast.remove(aviso.id)}
				aria-label="Cerrar aviso"
				title="Cerrar aviso"
			>
				<X size={18} aria-hidden="true" />
			</button>
		</div>
	{/each}
</div>

<style>
	.avisos {
		position: fixed;
		right: var(--e-5);
		bottom: var(--e-5);
		z-index: 900;
		display: grid;
		gap: var(--e-3);
		width: min(400px, calc(100vw - 2rem));
		pointer-events: none;
	}

	.aviso {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto;
		align-items: center;
		gap: var(--e-3);
		padding: var(--e-2) var(--e-2) var(--e-2) var(--e-4);
		border: 1px solid var(--linea);
		border-left: 4px solid var(--boligrafo);
		border-radius: var(--radio);
		background: var(--hoja);
		color: var(--tinta);
		box-shadow: var(--sombra-flotante);
		pointer-events: auto;
	}

	.aviso-success {
		border-left-color: var(--pizarra);
	}

	.aviso-error {
		border-left-color: var(--margen);
	}

	.aviso-info {
		border-left-color: var(--boligrafo);
	}

	.icono {
		display: inline-flex;
		align-items: center;
		color: var(--boligrafo);
	}

	.aviso-success .icono {
		color: var(--pizarra);
	}

	.aviso-error .icono {
		color: var(--margen);
	}

	.mensaje {
		font-size: var(--t-menor);
		line-height: 1.4;
		text-align: left;
	}

	@media (max-width: 768px) {
		.avisos {
			top: calc(var(--e-3) + env(safe-area-inset-top));
			right: var(--e-3);
			bottom: auto;
			left: var(--e-3);
			width: auto;
		}
	}
</style>
