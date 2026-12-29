import type { ElementoEditor } from './tipos';

export const CREDITO_PICTOGRAMAS =
	'Pictogramas: Sergio Palao. Origen: ARASAAC (arasaac.org). Licencia: CC BY-NC-SA. Propiedad: Gobierno de Aragón.';

function esPictograma(elemento: ElementoEditor): boolean {
	return (
		Boolean(elemento) &&
		typeof elemento === 'object' &&
		elemento.type === 'image' &&
		typeof elemento.pictogram === 'number' &&
		Number.isInteger(elemento.pictogram) &&
		elemento.pictogram > 0
	);
}

export function necesitaCredito(elementos: readonly ElementoEditor[]): boolean {
	if (!Array.isArray(elementos)) {
		throw new Error('La lista de elementos debe ser un arreglo.');
	}
	return elementos.some(esPictograma);
}
