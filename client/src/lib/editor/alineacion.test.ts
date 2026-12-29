import { describe, expect, it } from 'vitest';
import {
	alinear,
	cajaEnvolvente,
	distribuir,
	elementosEnZona,
	type Eje,
	type ModoAlineacion
} from './alineacion';
import type { ElementoEditor } from './tipos';

function crearElemento(parcial: Partial<ElementoEditor> & { id: number }): ElementoEditor {
	return {
		type: 'shape',
		shapeType: 'rectangle',
		x: 0,
		y: 0,
		width: 40,
		height: 30,
		z: 1,
		...parcial
	};
}

describe('alineacion', () => {
	it('calcula la caja envolvente de varias cajas', () => {
		const caja = cajaEnvolvente([
			{ x: 20, y: 30, width: 40, height: 50 },
			{ x: 100, y: 10, width: 20, height: 90 }
		]);
		expect(caja).toEqual({ x: 20, y: 10, width: 100, height: 90 });
	});

	it('alinea una unidad contra la hoja y varias unidades contra su caja envolvente respetando grupos y bloqueados', () => {
		const solo = crearElemento({ id: 1, x: 50, y: 60, width: 100, height: 80 });
		expect(alinear([solo], [1], 'centro')[0].x).toBe(300);
		expect(alinear([solo], [1], 'derecha')[0].x).toBe(600);
		expect(alinear([solo], [1], 'medio')[0].y).toBe(455);
		expect(alinear([solo], [1], 'abajo')[0].y).toBe(910);

		const g1 = crearElemento({ id: 10, x: 100, y: 100, width: 40, height: 20, group: 7 });
		const g2 = crearElemento({ id: 11, x: 160, y: 120, width: 40, height: 20, group: 7 });
		const suelto = crearElemento({ id: 12, x: 20, y: 200, width: 50, height: 30 });
		const bloqueado = crearElemento({ id: 13, x: 500, y: 500, width: 40, height: 40, locked: true });

		const alineadoIzq = alinear([g1, g2, suelto, bloqueado], [10, 12, 13], 'izquierda');
		expect(alineadoIzq[0].x).toBe(20);
		expect(alineadoIzq[1].x).toBe(80);
		expect(alineadoIzq[2].x).toBe(20);
		expect(alineadoIzq[3].x).toBe(500);

		const grupoSolo = alinear([g1, g2], [10], 'izquierda');
		expect(grupoSolo[0].x).toBe(0);
		expect(grupoSolo[1].x).toBe(60);
	});

	it('distribuye tres o más unidades dejando el mismo espacio sin mover primera ni última', () => {
		const a = crearElemento({ id: 1, x: 0, y: 10, width: 20, height: 20 });
		const b = crearElemento({ id: 2, x: 30, y: 10, width: 40, height: 20 });
		const c = crearElemento({ id: 3, x: 120, y: 10, width: 20, height: 20 });

		const resultado = distribuir([a, b, c], [1, 2, 3], 'horizontal');
		expect(resultado[0].x).toBe(0);
		expect(resultado[1].x).toBe(50);
		expect(resultado[2].x).toBe(120);

		const v1 = crearElemento({ id: 4, x: 10, y: 0, width: 20, height: 20 });
		const gA = crearElemento({ id: 5, x: 10, y: 30, width: 20, height: 10, group: 9 });
		const gB = crearElemento({ id: 6, x: 10, y: 50, width: 20, height: 10, group: 9 });
		const v3 = crearElemento({ id: 7, x: 10, y: 110, width: 20, height: 20 });

		const verticales = distribuir([v1, gA, gB, v3], [4, 5, 7], 'vertical');
		expect(verticales[0].y).toBe(0);
		expect(verticales[1].y).toBe(50);
		expect(verticales[2].y).toBe(70);
		expect(verticales[3].y).toBe(110);

		const dosElementos = distribuir([a, b], [1, 2], 'horizontal');
		expect(dosElementos).toEqual([a, b]);
	});

	it('devuelve elementos no bloqueados en la zona expandiendo grupos completos', () => {
		const fuera = crearElemento({ id: 1, x: 300, y: 300, width: 20, height: 20 });
		const g1 = crearElemento({ id: 2, x: 10, y: 10, width: 20, height: 20, group: 5 });
		const g2 = crearElemento({ id: 3, x: 400, y: 400, width: 20, height: 20, group: 5 });
		const gBloqueado = crearElemento({
			id: 4,
			x: 15,
			y: 15,
			width: 20,
			height: 20,
			group: 5,
			locked: true
		});
		const sueltoBloqueado = crearElemento({
			id: 5,
			x: 12,
			y: 12,
			width: 20,
			height: 20,
			locked: true
		});

		const ids = elementosEnZona([fuera, g1, g2, gBloqueado, sueltoBloqueado], {
			x: 0,
			y: 0,
			width: 50,
			height: 50
		});
		expect(ids).toEqual([2, 3]);
	});

	it('lanza errores claros ante parámetros inválidos', () => {
		expect(() => cajaEnvolvente([])).toThrow(/al menos una caja/i);
		expect(() => alinear([], [], 'diagonal' as ModoAlineacion)).toThrow(/modo/i);
		expect(() => distribuir([], [], 'oblicuo' as Eje)).toThrow(/eje/i);
		expect(() =>
			elementosEnZona([], { x: 0, y: 0, width: -10, height: 10 })
		).toThrow(/zona/i);
	});
});
