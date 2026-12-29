import { describe, expect, it } from 'vitest';
import { alternar, seleccionarUno, vaciar } from './seleccion';

describe('seleccion', () => {
	it('selecciona uno, alterna y vacía sin mutar el arreglo original', () => {
		const base = seleccionarUno(10);
		expect(base).toEqual([10]);

		const conDos = alternar(base, 20);
		expect(base).toEqual([10]);
		expect(conDos).toEqual([10, 20]);

		const quitado = alternar(conDos, 10);
		expect(conDos).toEqual([10, 20]);
		expect(quitado).toEqual([20]);

		expect(vaciar()).toEqual([]);
	});

	it('funciona en los límites con lista vacía e identificador cero', () => {
		expect(alternar([], 0)).toEqual([0]);
		expect(alternar([0], 0)).toEqual([]);
		expect(seleccionarUno(0)).toEqual([0]);
	});

	it('lanza error con entradas inválidas', () => {
		expect(() => seleccionarUno(Number.NaN)).toThrow(/número válido/i);
		expect(() => alternar([1], Number.POSITIVE_INFINITY)).toThrow(/número válido/i);
		expect(() => alternar(null as unknown as number[], 1)).toThrow(/arreglo/i);
	});
});
