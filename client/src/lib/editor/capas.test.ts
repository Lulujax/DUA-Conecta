import { describe, expect, it } from 'vitest';
import { enOrdenVisual, ordenarCapa, type MovimientoCapa } from './capas';
import type { ElementoEditor } from './tipos';

function crearElemento(id: number, z: number): ElementoEditor {
	return {
		id,
		type: 'shape',
		shapeType: 'rectangle',
		x: 0,
		y: 0,
		width: 40,
		height: 40,
		z
	};
}

describe('capas', () => {
	it('devuelve los elementos en orden visual de arriba hacia abajo desempatando por posición', () => {
		const lista = [
			crearElemento(1, 2),
			crearElemento(2, 2),
			crearElemento(3, 5),
			crearElemento(4, 1)
		];

		const visual = enOrdenVisual(lista);
		expect(visual.map((el) => el.id)).toEqual([3, 2, 1, 4]);
	});

	it('mueve al frente y al fondo conservando el orden del arreglo y renumerando desde 1', () => {
		const lista = [
			crearElemento(1, 10),
			crearElemento(2, 20),
			crearElemento(3, 30),
			crearElemento(4, 40)
		];

		const alFrente = ordenarCapa(lista, [1, 3], 'frente');
		expect(alFrente.map((el) => el.id)).toEqual([1, 2, 3, 4]);
		expect(alFrente.map((el) => el.z)).toEqual([3, 1, 4, 2]);

		const alFondo = ordenarCapa(lista, [2, 4], 'fondo');
		expect(alFondo.map((el) => el.id)).toEqual([1, 2, 3, 4]);
		expect(alFondo.map((el) => el.z)).toEqual([3, 1, 4, 2]);
	});

	it('sube y baja el conjunto un puesto pasando al vecino no seleccionado sin alterar su orden relativo', () => {
		const lista = [
			crearElemento(1, 1),
			crearElemento(2, 2),
			crearElemento(3, 3),
			crearElemento(4, 4)
		];

		const subido = ordenarCapa(lista, [2, 3], 'subir');
		expect(enOrdenVisual(subido).map((el) => el.id)).toEqual([3, 2, 4, 1]);
		expect(subido.map((el) => el.z)).toEqual([1, 3, 4, 2]);

		const bajado = ordenarCapa(lista, [2, 3], 'bajar');
		expect(enOrdenVisual(bajado).map((el) => el.id)).toEqual([4, 1, 3, 2]);
		expect(bajado.map((el) => el.z)).toEqual([3, 1, 2, 4]);
	});

	it('maneja límites de lista vacía, empates de z y elementos ya en los extremos', () => {
		expect(ordenarCapa([], [1], 'frente')).toEqual([]);

		const empatados = [crearElemento(1, 5), crearElemento(2, 5), crearElemento(3, 5)];
		const enTope = ordenarCapa(empatados, [3], 'subir');
		expect(enTope.map((el) => el.z)).toEqual([1, 2, 3]);

		const enFondo = ordenarCapa(empatados, [1], 'bajar');
		expect(enFondo.map((el) => el.z)).toEqual([1, 2, 3]);
	});

	it('lanza error claro con movimiento o listas inválidas', () => {
		expect(() => ordenarCapa([], [], 'saltar' as MovimientoCapa)).toThrow(/movimiento/i);
		expect(() =>
			enOrdenVisual(null as unknown as readonly ElementoEditor[])
		).toThrow(/arreglo/i);
	});
});
