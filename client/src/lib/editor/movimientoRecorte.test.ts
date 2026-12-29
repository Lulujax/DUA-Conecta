import { describe, expect, it } from 'vitest';
import { convertirDesplazamientoARecorte } from './movimientoRecorte';
import type { ElementoRecortable } from './recorte';

const BASE: ElementoRecortable = {
	x: 0,
	y: 0,
	width: 200,
	height: 100,
	rotation: 0,
	flipX: false
};

describe('convertirDesplazamientoARecorte', () => {
	it('convierte el movimiento considerando zoomScale y recorte previo', () => {
		const simple = convertirDesplazamientoARecorte(BASE, 20, 10, 1);
		expect(simple.dx).toBeCloseTo(0.1, 6);
		expect(simple.dy).toBeCloseTo(0.1, 6);

		const conZoom = convertirDesplazamientoARecorte(BASE, 20, 10, 0.5);
		expect(conZoom.dx).toBeCloseTo(0.2, 6);
		expect(conZoom.dy).toBeCloseTo(0.2, 6);

		const yaRecortada: ElementoRecortable = {
			...BASE,
			crop: { x: 0.25, y: 0.25, width: 0.5, height: 0.5 }
		};
		const sobreCompleta = convertirDesplazamientoARecorte(yaRecortada, 40, 20, 1);
		expect(sobreCompleta.dx).toBeCloseTo(0.1, 6);
		expect(sobreCompleta.dy).toBeCloseTo(0.1, 6);
	});

	it('convierte el movimiento respetando rotación y flipX', () => {
		const volteada = convertirDesplazamientoARecorte({ ...BASE, flipX: true }, 40, 20, 1);
		expect(volteada.dx).toBeCloseTo(-0.2, 6);
		expect(volteada.dy).toBeCloseTo(0.2, 6);

		const girada90 = convertirDesplazamientoARecorte({ ...BASE, rotation: 90 }, 0, 20, 1);
		expect(girada90.dx).toBeCloseTo(0.1, 6);
		expect(girada90.dy).toBeCloseTo(0, 6);

		const giradaYVolteada = convertirDesplazamientoARecorte(
			{ ...BASE, rotation: 90, flipX: true },
			10,
			20,
			1
		);
		expect(giradaYVolteada.dx).toBeCloseTo(-0.1, 6);
		expect(giradaYVolteada.dy).toBeCloseTo(-0.1, 6);
	});

	it('valida precondiciones y lanza errores claros', () => {
		expect(() =>
			convertirDesplazamientoARecorte({ ...BASE, width: 0 }, 10, 10, 1)
		).toThrow(/positivas/i);
		expect(() => convertirDesplazamientoARecorte(BASE, Number.NaN, 0, 1)).toThrow(/finitos/i);
		expect(() => convertirDesplazamientoARecorte(BASE, 10, 10, 0)).toThrow(/escala/i);
	});
});
