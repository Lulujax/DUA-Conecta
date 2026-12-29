import type { ElementoEditor } from './tipos';

export type MovimientoCapa = 'frente' | 'fondo' | 'subir' | 'bajar';

const MOVIMIENTOS_VALIDOS = new Set<MovimientoCapa>(['frente', 'fondo', 'subir', 'bajar']);

interface EntradaOrden {
	elemento: ElementoEditor;
	indice: number;
}

function capaSegura(elemento: ElementoEditor): number {
	return Number.isFinite(elemento.z) ? elemento.z : 0;
}

function ordenarDeFondoAFrente(elementos: readonly ElementoEditor[]): EntradaOrden[] {
	return elementos
		.map((elemento, indice) => ({ elemento, indice }))
		.sort((a, b) => {
			const diferencia = capaSegura(a.elemento) - capaSegura(b.elemento);
			return diferencia !== 0 ? diferencia : a.indice - b.indice;
		});
}

function aplicarMovimiento(
	ordenBase: readonly EntradaOrden[],
	seleccionados: ReadonlySet<number>,
	movimiento: MovimientoCapa
): EntradaOrden[] {
	if (movimiento === 'frente') {
		const noSeleccionados = ordenBase.filter((item) => !seleccionados.has(item.elemento.id));
		const elegidos = ordenBase.filter((item) => seleccionados.has(item.elemento.id));
		return [...noSeleccionados, ...elegidos];
	}

	if (movimiento === 'fondo') {
		const elegidos = ordenBase.filter((item) => seleccionados.has(item.elemento.id));
		const noSeleccionados = ordenBase.filter((item) => !seleccionados.has(item.elemento.id));
		return [...elegidos, ...noSeleccionados];
	}

	const resultado = [...ordenBase];
	if (movimiento === 'subir') {
		for (let i = resultado.length - 2; i >= 0; i--) {
			const actualSeleccionado = seleccionados.has(resultado[i].elemento.id);
			const siguienteSeleccionado = seleccionados.has(resultado[i + 1].elemento.id);
			if (actualSeleccionado && !siguienteSeleccionado) {
				const temporal = resultado[i];
				resultado[i] = resultado[i + 1];
				resultado[i + 1] = temporal;
			}
		}
		return resultado;
	}

	for (let i = 1; i < resultado.length; i++) {
		const actualSeleccionado = seleccionados.has(resultado[i].elemento.id);
		const anteriorSeleccionado = seleccionados.has(resultado[i - 1].elemento.id);
		if (actualSeleccionado && !anteriorSeleccionado) {
			const temporal = resultado[i];
			resultado[i] = resultado[i - 1];
			resultado[i - 1] = temporal;
		}
	}
	return resultado;
}

export function ordenarCapa(
	elementos: readonly ElementoEditor[],
	ids: readonly number[],
	movimiento: MovimientoCapa
): ElementoEditor[] {
	if (!Array.isArray(elementos)) {
		throw new Error('La lista de elementos debe ser un arreglo.');
	}
	if (!Array.isArray(ids)) {
		throw new Error('La lista de identificadores debe ser un arreglo.');
	}
	if (!MOVIMIENTOS_VALIDOS.has(movimiento)) {
		throw new Error('El movimiento de capa no es válido.');
	}
	if (elementos.length === 0) {
		return [];
	}

	const ordenBase = ordenarDeFondoAFrente(elementos);
	const seleccionados = new Set(ids);
	const nuevoOrden = aplicarMovimiento(ordenBase, seleccionados, movimiento);
	const nuevasCapas = new Map<number, number>();

	for (let posicion = 0; posicion < nuevoOrden.length; posicion++) {
		nuevasCapas.set(nuevoOrden[posicion].indice, posicion + 1);
	}

	return elementos.map((elemento, indice) => ({
		...elemento,
		z: nuevasCapas.get(indice) as number
	}));
}

export function enOrdenVisual(elementos: readonly ElementoEditor[]): ElementoEditor[] {
	if (!Array.isArray(elementos)) {
		throw new Error('La lista de elementos debe ser un arreglo.');
	}
	return ordenarDeFondoAFrente(elementos)
		.reverse()
		.map((item) => item.elemento);
}
