<script lang="ts">
	import Check from '@lucide/svelte/icons/check';
	import Circle from '@lucide/svelte/icons/circle';

	let { password = '', isValid = $bindable(false) } = $props<{
		password: string;
		isValid?: boolean;
	}>();

	let tieneLongitud = $derived(password.length >= 8);
	let tieneNumero = $derived(/\d/.test(password));
	let tieneMayuscula = $derived(/[A-Z]/.test(password));
	let tieneSimbolo = $derived(/[^\p{L}\p{N}\s]/u.test(password));

	let reglas = $derived([
		{ id: 'longitud', texto: 'Al menos 8 caracteres', cumplida: tieneLongitud },
		{ id: 'numero', texto: 'Al menos un número', cumplida: tieneNumero },
		{ id: 'mayuscula', texto: 'Al menos una mayúscula', cumplida: tieneMayuscula },
		{ id: 'simbolo', texto: 'Al menos un símbolo', cumplida: tieneSimbolo }
	]);

	let totalCumplidas = $derived(reglas.filter((regla) => regla.cumplida).length);

	$effect(() => {
		isValid = totalCumplidas === 4;
	});
</script>

<div class="requisitos">
	<p class="ayuda">Requisitos cumplidos: {totalCumplidas} de 4</p>
	<ul>
		{#each reglas as regla (regla.id)}
			<li class:cumplida={regla.cumplida}>
				<span class="icono" aria-hidden="true">
					{#if regla.cumplida}
						<Check size={16} />
					{:else}
						<Circle size={14} />
					{/if}
				</span>
				<span>{regla.texto}</span>
				<span class="solo-lectores">{regla.cumplida ? '(cumplido)' : '(pendiente)'}</span>
			</li>
		{/each}
	</ul>
</div>

<style>
	.requisitos {
		display: grid;
		gap: var(--e-2);
	}

	ul {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--e-2) var(--e-4);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: flex;
		align-items: center;
		gap: var(--e-2);
		color: var(--tinta-suave);
		font-size: var(--t-menor);
	}

	li.cumplida {
		color: var(--pizarra);
		font-weight: 700;
	}

	.icono {
		display: inline-flex;
		align-items: center;
		flex-shrink: 0;
	}

	@media (max-width: 480px) {
		ul {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
