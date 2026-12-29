import { MAXIMO_HISTORIAL } from './tipos';

export interface Historial<T = string> {
	readonly estados: readonly T[];
	readonly indice: number;
}

function validarHistorial<T>(historial: Historial<T>): void {
	if (!historial || !Array.isArray(historial.estados) || historial.estados.length === 0) {
		throw new Error('El historial debe tener al menos un estado.');
	}
	if (
		!Number.isInteger(historial.indice) ||
		historial.indice < 0 ||
		historial.indice >= historial.estados.length
	) {
		throw new Error('El índice del historial está fuera de rango.');
	}
}

export function crearHistorial<T>(estadoInicial: T): Historial<T> {
	if (estadoInicial === undefined) {
		throw new Error('El estado inicial del historial es obligatorio.');
	}
	return {
		estados: [estadoInicial],
		indice: 0
	};
}

export function registrar<T>(
	historial: Historial<T>,
	nuevoEstado: T,
	maximo: number = MAXIMO_HISTORIAL
): Historial<T> {
	validarHistorial(historial);
	if (nuevoEstado === undefined) {
		throw new Error('El nuevo estado del historial es obligatorio.');
	}
	if (!Number.isInteger(maximo) || maximo < 1) {
		throw new Error('El límite máximo del historial debe ser un entero positivo.');
	}
	if (Object.is(historial.estados[historial.indice], nuevoEstado)) {
		return historial;
	}
	const base = historial.estados.slice(0, historial.indice + 1);
	const combinados = [...base, nuevoEstado];
	const recortados =
		combinados.length > maximo ? combinados.slice(combinados.length - maximo) : combinados;
	return {
		estados: recortados,
		indice: recortados.length - 1
	};
}

export function puedeRetroceder<T>(historial: Historial<T>): boolean {
	validarHistorial(historial);
	return historial.indice > 0;
}

export function puedeAvanzar<T>(historial: Historial<T>): boolean {
	validarHistorial(historial);
	return historial.indice < historial.estados.length - 1;
}

export function retroceder<T>(historial: Historial<T>): Historial<T> {
	validarHistorial(historial);
	if (!puedeRetroceder(historial)) {
		return historial;
	}
	return {
		estados: historial.estados,
		indice: historial.indice - 1
	};
}

export function avanzar<T>(historial: Historial<T>): Historial<T> {
	validarHistorial(historial);
	if (!puedeAvanzar(historial)) {
		return historial;
	}
	return {
		estados: historial.estados,
		indice: historial.indice + 1
	};
}
