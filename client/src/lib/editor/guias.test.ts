import { describe, expect, it } from 'vitest';
import type { Caja } from './geometria';
import { calcularGuias } from './guias';

describe('guias', () => {
	it('ajusta al centro y bordes de la hoja dentro del umbral', () => {
		const caja: Caja = { x: 298, y: 443, width: 100, height: 100 };
		const resultado = calcularGuias(caja, []);

		expect(resultado).toEqual({
			dx: 2,
			dy: 2,
			vertical: 350,
			horizontal: 495
		});
	});

	it('elige el ajuste más pequeño en valor absoluto entre otras cajas y la hoja', () => {
		const caja: Caja = { x: 105, y: 204, width: 50, height: 40 };
		const otras: Caja[] = [
			{ x: 100, y: 200, width: 80, height: 40 },
			{ x: 107, y: 243, width: 30, height: 20 }
		];

		const resultado = calcularGuias(caja, otras, 6);
		expect(resultado.dx).toBe(2);
		expect(resultado.vertical).toBe(107);
		expect(resultado.dy).toBe(-1);
		expect(resultado.horizontal).toBe(243);
	});

	it('devuelve cero y null cuando no hay coincidencias dentro del umbral y detecta coincidencia exacta', () => {
		const sinCoincidencia = calcularGuias({ x: 120, y: 120, width: 40, height: 40 }, [], 6);
		expect(sinCoincidencia).toEqual({
			dx: 0,
			dy: 0,
			vertical: null,
			horizontal: null
		});

		const exacta = calcularGuias({ x: 0, y: 950, width: 40, height: 40 }, [], 6);
		expect(exacta).toEqual({
			dx: 0,
			dy: 0,
			vertical: 0,
			horizontal: 990
		});

		const enLimite = calcularGuias({ x: 6, y: 120, width: 40, height: 40 }, [], 6);
		expect(enLimite.dx).toBe(-6);
		expect(enLimite.vertical).toBe(0);

		const fueraDeLimite = calcularGuias({ x: 7, y: 120, width: 40, height: 40 }, [], 6);
		expect(fueraDeLimite.dx).toBe(0);
		expect(fueraDeLimite.vertical).toBeNull();
	});

	it('lanza error claro con parámetros inválidos', () => {
		expect(() =>
			calcularGuias({ x: Number.NaN, y: 0, width: 10, height: 10 }, [])
		).toThrow(/caja/i);
		expect(() => calcularGuias({ x: 0, y: 0, width: 10, height: 10 }, [], -1)).toThrow(
			/no negativo/i
		);
		expect(() =>
			calcularGuias({ x: 0, y: 0, width: 10, height: 10 }, [{ x: 0, y: 0, width: -5, height: 10 }])
		).toThrow(/referencia/i);
	});
});
