<script lang="ts">
	let { destino = '/' } = $props<{ destino?: string }>();
</script>

<a href={destino} class="marca" aria-label="DUA-Conecta, ir al inicio">
	<img src="/favicon.svg" alt="" width="32" height="32" />
	<span>DUA-Conecta</span>
</a>

<style>
	.marca {
		display: inline-flex;
		align-items: center;
		gap: var(--e-2);
		min-height: 44px;
		color: var(--tinta);
		font-family: var(--letra-titulo);
		font-size: var(--t-medio);
		font-weight: 700;
		text-decoration: none;
		white-space: nowrap;
	}

	@media (max-width: 420px) {
		.marca {
			gap: var(--e-1);
			font-size: 1.0625rem;
		}

		img {
			width: 26px;
			height: 26px;
		}
	}
</style>
