<script module lang="ts">
	let contadorVentanasSopa = 0;
</script>

<script lang="ts">
	import { tick } from 'svelte';
	import Ventana from '$lib/components/ui/Ventana.svelte';
	import { editorStore } from '$lib/editor/editor.store.svelte';
	import { crearSopa } from '$lib/editor/sopaLetras';

	let {
		abierta = false,
		alCerrar,
		alAgregar = undefined
	} = $props<{
		abierta: boolean;
		alCerrar: () => void;
		alAgregar?: () => void;
	}>();

	const idCampo = `ventana-sopa-${++contadorVentanasSopa}`;

	let textoPalabras = $state('');
	let conDiagonales = $state(false);
	let errorSopa = $state('');
	let campoPalabras: HTMLTextAreaElement | null = $state(null);

	$effect(() => {
		if (abierta) {
			textoPalabras = '';
			conDiagonales = false;
			errorSopa = '';
			tick().then(() => {
				campoPalabras?.focus();
			});
		}
	});

	function manejarEnvio(evento: SubmitEvent): void {
		evento.preventDefault();
		const palabras = textoPalabras
			.split(/\r?\n/)
			.map((linea) => linea.trim())
			.filter((linea) => linea.length > 0);

		try {
			const generados = crearSopa(palabras, { diagonales: conDiagonales }, 1);
			errorSopa = '';
			const agregado = editorStore.addElements((capa) =>
				generados.map((elemento, indice) => ({ ...elemento, z: capa + indice }))
			);
			if (agregado) {
				alCerrar();
				alAgregar?.();
			}
		} catch (error) {
			errorSopa = error instanceof Error ? error.message : 'No se pudo crear la sopa de letras.';
			campoPalabras?.focus();
		}
	}
</script>

<Ventana {abierta} titulo="Sopa de letras" {alCerrar} ancho="30rem">
	<form class="formulario" onsubmit={manejarEnvio} novalidate>
		<div class="campo">
			<label for={idCampo}>Palabras (una por línea)</label>
			<textarea
				bind:this={campoPalabras}
				id={idCampo}
				class="entrada area-palabras"
				rows="6"
				bind:value={textoPalabras}
				placeholder={'árbol\nniño\nsol\ncasa'}
				aria-invalid={errorSopa ? 'true' : undefined}
				aria-describedby={errorSopa ? `${idCampo}-error` : `${idCampo}-ayuda`}
			></textarea>
			<p id="{idCampo}-ayuda" class="ayuda">
				Escribe de 3 a 10 palabras de 2 a 12 letras, una en cada línea.
			</p>
			{#if errorSopa}
				<p id="{idCampo}-error" class="mensaje-error" role="alert">{errorSopa}</p>
			{/if}
		</div>

		<label class="casilla-opcion">
			<input type="checkbox" bind:checked={conDiagonales} />
			<span>Con diagonales</span>
		</label>

		<div class="acciones">
			<button type="button" class="boton boton-secundario" onclick={alCerrar}>Cancelar</button>
			<button type="submit" class="boton">Agregar sopa de letras</button>
		</div>
	</form>
</Ventana>

<style>
	.formulario {
		display: grid;
		gap: var(--e-4);
	}

	.area-palabras {
		min-height: 9rem;
		resize: vertical;
	}

	.casilla-opcion {
		display: inline-flex;
		align-items: center;
		gap: var(--e-2);
		min-height: 44px;
		font-weight: 700;
		cursor: pointer;
	}

	.casilla-opcion input {
		width: 20px;
		height: 20px;
		accent-color: var(--boligrafo);
		cursor: pointer;
	}

	.acciones {
		display: flex;
		flex-wrap: wrap;
		justify-content: flex-end;
		gap: var(--e-3);
	}

	@media (max-width: 480px) {
		.formulario {
			gap: var(--e-3);
		}

		.area-palabras {
			min-height: 7.5rem;
			height: 7.5rem;
		}
	}
</style>
