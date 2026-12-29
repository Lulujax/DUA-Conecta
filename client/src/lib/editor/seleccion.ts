function validarId(id: number): void {
	if (typeof id !== 'number' || !Number.isFinite(id)) {
		throw new Error('El identificador del elemento debe ser un número válido.');
	}
}

export function alternar(seleccionados: readonly number[], id: number): number[] {
	if (!Array.isArray(seleccionados)) {
		throw new Error('La lista de elementos seleccionados debe ser un arreglo.');
	}
	validarId(id);
	if (seleccionados.includes(id)) {
		return seleccionados.filter((actual) => actual !== id);
	}
	return [...seleccionados, id];
}

export function seleccionarUno(id: number): number[] {
	validarId(id);
	return [id];
}

export function vaciar(): number[] {
	return [];
}
