import type { ElementoEditor } from './tipos';

export function conAltoReal(elemento: ElementoEditor): ElementoEditor {
	if (elemento.type !== 'text' || typeof document === 'undefined') {
		return elemento;
	}
	const nodo = document.querySelector<HTMLElement>(`[data-element-id="${elemento.id}"]`);
	return nodo && nodo.offsetHeight > 0 ? { ...elemento, height: nodo.offsetHeight } : elemento;
}

export function aplicarPosiciones(
	elementos: readonly ElementoEditor[],
	movidos: readonly ElementoEditor[]
): ElementoEditor[] {
	const posiciones = new Map(movidos.map(({ id, x, y }) => [id, { x, y }]));
	return elementos.map((elemento) => ({ ...elemento, ...posiciones.get(elemento.id) }));
}
