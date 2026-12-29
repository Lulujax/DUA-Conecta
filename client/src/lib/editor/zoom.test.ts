import { describe, expect, it } from 'vitest';
import { siguienteZoom } from './zoom';

describe('siguienteZoom', () => {
	it('pasa al nivel más cercano en cada sentido', () => {
		expect(siguienteZoom(0.87, 'acercar')).toBe(1);
		expect(siguienteZoom(0.87, 'alejar')).toBe(0.75);
	});

	it('se queda en los extremos', () => {
		expect(siguienteZoom(3, 'acercar')).toBe(3);
		expect(siguienteZoom(0.25, 'alejar')).toBe(0.25);
	});

	it('rechaza valores inválidos', () => {
		expect(() => siguienteZoom(0, 'acercar')).toThrow('positivo');
		expect(() => siguienteZoom(Number.NaN, 'alejar')).toThrow('positivo');
	});
});
