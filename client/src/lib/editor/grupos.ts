import { generarId } from './fabrica';
import type { ElementoEditor } from './tipos';

export function conSuGrupo(elementos: readonly ElementoEditor[], id: number): number[] {
	const elemento = elementos.find((candidato) => candidato.id === id);
	if (!elemento) {
		throw new Error('El elemento no está en la hoja.');
	}
	if (elemento.group === undefined) {
		return [id];
	}
	return elementos.filter(({ group }) => group === elemento.group).map((miembro) => miembro.id);
}

export function agrupar(elementos: readonly ElementoEditor[], ids: readonly number[]): ElementoEditor[] {
	if (ids.length < 2) {
		throw new Error('Se necesitan al menos dos elementos para agrupar.');
	}
	const conjunto = new Set(ids);
	const grupo = generarId();
	return elementos.map((elemento) =>
		conjunto.has(elemento.id) ? { ...elemento, group: grupo } : elemento
	);
}

export function desagrupar(elementos: readonly ElementoEditor[], ids: readonly number[]): ElementoEditor[] {
	const conjunto = new Set(ids);
	return elementos.map((elemento) => {
		if (!conjunto.has(elemento.id) || elemento.group === undefined) {
			return elemento;
		}
		const suelto = { ...elemento };
		delete suelto.group;
		return suelto;
	});
}

export function comoCopias(copias: readonly ElementoEditor[]): ElementoEditor[] {
	const gruposNuevos = new Map<number, number>();
	return copias.map((copia) => {
		const nueva = { ...copia };
		delete nueva.locked;
		if (copia.group !== undefined) {
			const grupo = gruposNuevos.get(copia.group) ?? generarId();
			gruposNuevos.set(copia.group, grupo);
			nueva.group = grupo;
		}
		return nueva;
	});
}
