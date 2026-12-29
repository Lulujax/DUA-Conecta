import { describe, expect, it } from 'vitest';
import { crearTrazo, rutaTrazo, tocaTrazo } from './trazos';
import { TAMANO_MINIMO, type ElementoEditor } from './tipos';

describe('trazos', () => {
	it('crea un trazo sin puntos amontonados, con caja, margen y puntos relativos a 4 decimales', () => {
		const trazo = crearTrazo(
			[
				{ x: 10, y: 20 },
				{ x: 11, y: 20 },
				{ x: 60, y: 20.2 },
				{ x: 110, y: 20 }
			],
			{ color: '#112233', grosor: 4, opacidad: 0.8, z: 3 }
		);

		expect(trazo.type).toBe('drawing');
		expect(trazo.stroke).toBe('#112233');
		expect(trazo.strokeWidth).toBe(4);
		expect(trazo.opacity).toBe(0.8);
		expect(trazo.rotation).toBe(0);
		expect(trazo.z).toBe(3);
		expect(trazo.x).toBe(8);
		expect(trazo.width).toBe(104);
		expect(trazo.height).toBe(TAMANO_MINIMO);
		expect(trazo.points).toHaveLength(6);
		for (const valor of trazo.points ?? []) {
			expect(valor).toBeGreaterThanOrEqual(0);
			expect(valor).toBeLessThanOrEqual(1);
			expect(Math.round(valor * 10000) / 10000).toBe(valor);
		}
	});

	it('conserva las esquinas del dibujo', () => {
		const trazo = crearTrazo(
			[
				{ x: 0, y: 0 },
				{ x: 50, y: 40 },
				{ x: 100, y: 0 }
			],
			{ color: '#000000', grosor: 4, opacidad: 1, z: 1 }
		);

		expect(trazo.points).toHaveLength(6);
		expect(trazo.width).toBe(104);
		expect(trazo.height).toBe(44);
	});

	it('permite un solo punto como toque visible y genera ruta SVG correcta', () => {
		const toque = crearTrazo([{ x: 50, y: 80 }], {
			color: '#ff0000',
			grosor: 4,
			opacidad: 1,
			z: 2
		});

		expect(toque.width).toBe(TAMANO_MINIMO);
		expect(toque.height).toBe(TAMANO_MINIMO);
		expect(toque.x).toBe(45);
		expect(toque.y).toBe(75);
		expect(toque.points).toEqual([0.5, 0.5]);
		expect(rutaTrazo(toque.points!, toque.width, toque.height)).toBe('M 5 5 l 0.01 0');
		expect(tocaTrazo(toque, { x: 50, y: 80 }, 0)).toBe(true);
		expect(tocaTrazo(toque, { x: 52, y: 80 }, 0)).toBe(true);
		expect(tocaTrazo(toque, { x: 53, y: 80 }, 0)).toBe(false);
	});

	it('genera rutas suaves con curvas cuadráticas por puntos medios', () => {
		expect(rutaTrazo([0, 0, 1, 1], 100, 50)).toBe('M 0 0 L 100 50');
		expect(rutaTrazo([0, 0, 0.5, 1, 1, 0], 100, 100)).toBe('M 0 0 Q 50 100 75 50 L 100 0');
	});

	it('detecta colisiones considerando grosor, radio, rotación y flipX', () => {
		const horizontal = crearTrazo(
			[
				{ x: 10, y: 50 },
				{ x: 110, y: 50 }
			],
			{ color: '#000000', grosor: 4, opacidad: 1, z: 1 }
		);

		expect(tocaTrazo(horizontal, { x: 60, y: 55 }, 4)).toBe(true);
		expect(tocaTrazo(horizontal, { x: 60, y: 58 }, 4)).toBe(false);

		const rotado: ElementoEditor = {
			id: 2,
			type: 'drawing',
			x: 100,
			y: 100,
			width: 100,
			height: 100,
			z: 1,
			rotation: 90,
			strokeWidth: 4,
			points: [0.1, 0.5, 0.5, 0.5]
		};
		expect(tocaTrazo(rotado, { x: 150, y: 120 }, 2)).toBe(true);
		expect(tocaTrazo(rotado, { x: 120, y: 150 }, 2)).toBe(false);

		const volteado: ElementoEditor = {
			id: 3,
			type: 'drawing',
			x: 100,
			y: 100,
			width: 100,
			height: 100,
			z: 1,
			rotation: 0,
			flipX: true,
			strokeWidth: 4,
			points: [0.1, 0.5, 0.3, 0.5]
		};
		expect(tocaTrazo(volteado, { x: 180, y: 150 }, 2)).toBe(true);
		expect(tocaTrazo(volteado, { x: 120, y: 150 }, 2)).toBe(false);

		const forma: ElementoEditor = {
			id: 4,
			type: 'shape',
			shapeType: 'rectangle',
			x: 0,
			y: 0,
			width: 100,
			height: 100,
			z: 1
		};
		expect(tocaTrazo(forma, { x: 50, y: 50 }, 10)).toBe(false);
	});

	it('lanza errores claros ante parámetros inválidos', () => {
		expect(() =>
			crearTrazo([], { color: '#000000', grosor: 4, opacidad: 1, z: 1 })
		).toThrow(/al menos un punto/i);
		expect(() =>
			crearTrazo([{ x: Number.NaN, y: 10 }], { color: '#000000', grosor: 4, opacidad: 1, z: 1 })
		).toThrow(/finitas/i);
		expect(() =>
			crearTrazo([{ x: 10, y: 10 }], { color: '#000000', grosor: 0, opacidad: 1, z: 1 })
		).toThrow(/positivo/i);
		expect(() => rutaTrazo([0.5], 100, 100)).toThrow(/par/i);
		expect(() => rutaTrazo([0.5, 0.5], 0, 100)).toThrow(/positivos/i);
		expect(() =>
			tocaTrazo(
				crearTrazo([{ x: 10, y: 10 }], { color: '#000000', grosor: 4, opacidad: 1, z: 1 }),
				{ x: 10, y: 10 },
				-1
			)
		).toThrow(/no negativo/i);
	});
});
