import { describe, expect, it } from 'vitest';
import { buscarAlturaLibre } from './espacioLibre';

const nueva = { x: 40, y: 200, width: 300, height: 100 };

describe('buscarAlturaLibre', () => {
	it('se queda en su sitio si está libre y baja si está ocupado', () => {
		expect(buscarAlturaLibre(nueva, [{ x: 400, y: 200, width: 100, height: 100 }])).toBe(200);
		const apiladas = [
			{ x: 40, y: 312, width: 300, height: 88 },
			{ x: 40, y: 190, width: 300, height: 110 }
		];
		expect(buscarAlturaLibre(nueva, apiladas)).toBe(412);
	});

	it('avisa con null si la hoja está llena', () => {
		expect(buscarAlturaLibre(nueva, [{ x: 0, y: 0, width: 700, height: 990 }])).toBeNull();
	});

	it('rechaza medidas inválidas', () => {
		expect(() => buscarAlturaLibre({ ...nueva, width: Number.NaN }, [])).toThrow('válidos');
	});
});
