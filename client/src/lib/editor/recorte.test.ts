import { describe, expect, it } from 'vitest';
import {
	RECORTE_COMPLETO,
	RECORTE_MINIMO,
	arrastrarRecorte,
	cajaTrasRecorte,
	estiloFotoRecortada,
	moverRecorte,
	type ElementoRecortable
} from './recorte';
import type { Esquina, Recorte } from './tipos';

function puntoFotoEnHoja(elemento: ElementoRecortable, px: number, py: number) {
	const recorte = elemento.crop ?? RECORTE_COMPLETO;
	const anchoFoto = elemento.width / recorte.width;
	const altoFoto = elemento.height / recorte.height;
	const localX = (px - (recorte.x + recorte.width / 2)) * anchoFoto * (elemento.flipX ? -1 : 1);
	const localY = (py - (recorte.y + recorte.height / 2)) * altoFoto;
	const rad = ((elemento.rotation ?? 0) * Math.PI) / 180;
	const cos = Math.cos(rad);
	const sin = Math.sin(rad);
	return {
		x: elemento.x + elemento.width / 2 + localX * cos - localY * sin,
		y: elemento.y + elemento.height / 2 + localX * sin + localY * cos
	};
}

describe('recorte', () => {
	it('define RECORTE_COMPLETO como toda la foto', () => {
		expect(RECORTE_COMPLETO).toEqual({ x: 0, y: 0, width: 1, height: 1 });
	});

	it('arrastra esquinas y lados respetando el mínimo 0.05 y los bordes 0..1', () => {
		const base: Recorte = { x: 0.2, y: 0.2, width: 0.6, height: 0.5 };

		const tl = arrastrarRecorte(base, 'tl', 0.1, -0.5);
		expect(tl.x).toBeCloseTo(0.3, 6);
		expect(tl.y).toBe(0);
		expect(tl.x + tl.width).toBeCloseTo(0.8, 6);
		expect(tl.y + tl.height).toBeCloseTo(0.7, 6);

		const tlMinimo = arrastrarRecorte(base, 'tl', 5, 5);
		expect(tlMinimo.width).toBeGreaterThanOrEqual(RECORTE_MINIMO);
		expect(tlMinimo.height).toBeGreaterThanOrEqual(RECORTE_MINIMO);
		expect(tlMinimo.x + tlMinimo.width).toBeCloseTo(0.8, 6);
		expect(tlMinimo.y + tlMinimo.height).toBeCloseTo(0.7, 6);

		const brLimite = arrastrarRecorte(base, 'br', 5, 5);
		expect(brLimite).toEqual({ x: 0.2, y: 0.2, width: 0.8, height: 0.8 });

		const brMinimo = arrastrarRecorte(base, 'br', -5, -5);
		expect(brMinimo).toEqual({ x: 0.2, y: 0.2, width: RECORTE_MINIMO, height: RECORTE_MINIMO });

		const soloIzquierda = arrastrarRecorte({ x: 0.1, y: 0.1, width: 0.2, height: 0.5 }, 'l', 5, 0.5);
		expect(soloIzquierda.width).toBe(RECORTE_MINIMO);
		expect(soloIzquierda.x + soloIzquierda.width).toBeCloseTo(0.3, 6);
		expect(soloIzquierda.y).toBe(0.1);
		expect(soloIzquierda.height).toBe(0.5);

		const soloArriba = arrastrarRecorte(base, 't', 0.5, 0.1);
		expect(soloArriba.x).toBe(0.2);
		expect(soloArriba.width).toBe(0.6);
		expect(soloArriba.y).toBeCloseTo(0.3, 6);
		expect(soloArriba.y + soloArriba.height).toBeCloseTo(0.7, 6);

		const soloDerecha = arrastrarRecorte(base, 'r', -0.1, 0.5);
		expect(soloDerecha.x).toBe(0.2);
		expect(soloDerecha.width).toBeCloseTo(0.5, 6);
		expect(soloDerecha.y).toBe(0.2);
		expect(soloDerecha.height).toBe(0.5);

		const soloAbajo = arrastrarRecorte(base, 'b', 0.5, 0.1);
		expect(soloAbajo.x).toBe(0.2);
		expect(soloAbajo.width).toBe(0.6);
		expect(soloAbajo.y).toBe(0.2);
		expect(soloAbajo.height).toBeCloseTo(0.6, 6);
	});

	it('mueve el recorte sin cambiar su tamaño ni salirse de 0..1', () => {
		const base: Recorte = { x: 0.2, y: 0.3, width: 0.4, height: 0.5 };

		const movido = moverRecorte(base, 0.1, -0.1);
		expect(movido.x).toBeCloseTo(0.3, 6);
		expect(movido.y).toBeCloseTo(0.2, 6);
		expect(movido.width).toBe(0.4);
		expect(movido.height).toBe(0.5);

		const topeMaximo = moverRecorte(base, 2, 2);
		expect(topeMaximo.x).toBeCloseTo(0.6, 6);
		expect(topeMaximo.y).toBeCloseTo(0.5, 6);
		expect(topeMaximo.x + topeMaximo.width).toBeLessThanOrEqual(1);
		expect(topeMaximo.y + topeMaximo.height).toBeLessThanOrEqual(1);

		const topeMinimo = moverRecorte(base, -2, -2);
		expect(topeMinimo).toEqual({ x: 0, y: 0, width: 0.4, height: 0.5 });
	});

	it('mantiene la foto quieta y del mismo tamaño al recortar sin rotación ni volteo', () => {
		const elemento: ElementoRecortable = { x: 100, y: 200, width: 400, height: 300 };
		const nuevo: Recorte = { x: 0.25, y: 0.1, width: 0.5, height: 0.5 };

		const caja = cajaTrasRecorte(elemento, nuevo);
		expect(caja.x).toBeCloseTo(200, 6);
		expect(caja.y).toBeCloseTo(230, 6);
		expect(caja.width).toBeCloseTo(200, 6);
		expect(caja.height).toBeCloseTo(150, 6);
	});

	it('conserva inmóvil cada punto de la foto con recorte previo, rotación y flipX', () => {
		const casos: Array<{ rotation: number; flipX: boolean; crop?: Recorte }> = [
			{ rotation: 0, flipX: true },
			{ rotation: 90, flipX: false },
			{ rotation: 90, flipX: true, crop: { x: 0.1, y: 0.2, width: 0.5, height: 0.4 } },
			{ rotation: 37, flipX: false, crop: { x: 0.2, y: 0.1, width: 0.6, height: 0.7 } },
			{ rotation: 215, flipX: true, crop: { x: 0.15, y: 0.25, width: 0.5, height: 0.5 } }
		];
		const recorteNuevo: Recorte = { x: 0.3, y: 0.1, width: 0.4, height: 0.6 };

		for (const caso of casos) {
			const original: ElementoRecortable = {
				x: 120,
				y: 80,
				width: 200,
				height: 120,
				rotation: caso.rotation,
				flipX: caso.flipX,
				crop: caso.crop
			};
			const caja = cajaTrasRecorte(original, recorteNuevo);
			const recortado: ElementoRecortable = {
				...original,
				...caja,
				crop: recorteNuevo
			};

			for (const [px, py] of [
				[0, 0],
				[0.5, 0.5],
				[0.2, 0.8],
				[1, 1]
			]) {
				const antes = puntoFotoEnHoja(original, px, py);
				const despues = puntoFotoEnHoja(recortado, px, py);
				expect(despues.x).toBeCloseTo(antes.x, 5);
				expect(despues.y).toBeCloseTo(antes.y, 5);
			}

			const restaurado = cajaTrasRecorte(recortado, caso.crop ?? RECORTE_COMPLETO);
			expect(restaurado.x).toBeCloseTo(original.x, 5);
			expect(restaurado.y).toBeCloseTo(original.y, 5);
			expect(restaurado.width).toBeCloseTo(original.width, 5);
			expect(restaurado.height).toBeCloseTo(original.height, 5);
		}
	});

	it('calcula los estilos en porcentaje para la imagen recortada', () => {
		expect(estiloFotoRecortada(RECORTE_COMPLETO)).toEqual({
			width: '100%',
			height: '100%',
			left: '0%',
			top: '0%'
		});

		expect(estiloFotoRecortada({ x: 0.25, y: 0.5, width: 0.5, height: 0.25 })).toEqual({
			width: '200%',
			height: '400%',
			left: '-50%',
			top: '-200%'
		});
	});

	it('valida precondiciones y lanza errores claros en español', () => {
		expect(() => arrastrarRecorte({ x: -0.1, y: 0, width: 0.5, height: 0.5 }, 'tl', 0, 0)).toThrow(
			/recorte/i
		);
		expect(() => arrastrarRecorte(RECORTE_COMPLETO, 'zz' as Esquina, 0, 0)).toThrow(/esquina/i);
		expect(() => arrastrarRecorte(RECORTE_COMPLETO, 'br', Number.NaN, 0)).toThrow(/finitos/i);
		expect(() => moverRecorte(RECORTE_COMPLETO, 0, Number.POSITIVE_INFINITY)).toThrow(/finitos/i);
		expect(() =>
			cajaTrasRecorte({ x: 0, y: 0, width: 0, height: 100 }, RECORTE_COMPLETO)
		).toThrow(/positivas/i);
		expect(() =>
			estiloFotoRecortada({ x: 0, y: 0, width: 0.01, height: 0.5 })
		).toThrow(/mínimo/i);
	});
});
