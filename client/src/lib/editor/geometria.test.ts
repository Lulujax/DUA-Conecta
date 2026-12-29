import { describe, expect, it } from 'vitest';
import { calcularRotacion, moverVarios, redimensionar } from './geometria';
import { TAMANO_MINIMO, type ElementoEditor, type Esquina } from './tipos';

function crearRectangulo(parcial?: Partial<ElementoEditor>): ElementoEditor {
	return {
		id: 1,
		type: 'shape',
		shapeType: 'rectangle',
		x: 100,
		y: 200,
		width: 80,
		height: 60,
		z: 1,
		...parcial
	};
}

function puntoEnAngulo(grados: number, radio: number = 100) {
	const rad = (grados * Math.PI) / 180;
	return { x: Math.cos(rad) * radio, y: Math.sin(rad) * radio };
}

describe('geometria', () => {
	it('mueve solo los elementos seleccionados sin mutar los originales', () => {
		const a = crearRectangulo({ id: 1, x: 10, y: 20 });
		const b = crearRectangulo({ id: 2, x: 50, y: 60 });
		const c = crearRectangulo({ id: 3, x: 90, y: 100 });

		const movidos = moverVarios([a, b, c], [1, 3], 15, -5);
		expect(movidos[0]).toMatchObject({ id: 1, x: 25, y: 15 });
		expect(movidos[1]).toBe(b);
		expect(movidos[2]).toMatchObject({ id: 3, x: 105, y: 95 });
		expect(a.x).toBe(10);
	});

	it('redimensiona las cuatro esquinas manteniendo quieta la esquina opuesta al llegar al mínimo', () => {
		const el = crearRectangulo({ x: 100, y: 200, width: 80, height: 60 });
		const derechaOriginal = el.x + el.width;
		const abajoOriginal = el.y + el.height;

		const br = redimensionar(el, 'br', -200, -200);
		expect(br).toEqual({ x: 100, y: 200, width: TAMANO_MINIMO, height: TAMANO_MINIMO });

		const bl = redimensionar(el, 'bl', 200, -200);
		expect(bl.width).toBe(TAMANO_MINIMO);
		expect(bl.height).toBe(TAMANO_MINIMO);
		expect(bl.x + bl.width).toBe(derechaOriginal);
		expect(bl.y).toBe(el.y);

		const tr = redimensionar(el, 'tr', -200, 200);
		expect(tr.width).toBe(TAMANO_MINIMO);
		expect(tr.height).toBe(TAMANO_MINIMO);
		expect(tr.x).toBe(el.x);
		expect(tr.y + tr.height).toBe(abajoOriginal);

		const tl = redimensionar(el, 'tl', 200, 200);
		expect(tl.width).toBe(TAMANO_MINIMO);
		expect(tl.height).toBe(TAMANO_MINIMO);
		expect(tl.x + tl.width).toBe(derechaOriginal);
		expect(tl.y + tl.height).toBe(abajoOriginal);
	});

	it('conserva proporción y esquina opuesta fija en círculos e imágenes', () => {
		const circulo = crearRectangulo({
			shapeType: 'circle',
			x: 100,
			y: 100,
			width: 80,
			height: 80
		});
		const cajaCirculo = redimensionar(circulo, 'tl', -40, -10);
		expect(cajaCirculo.width).toBe(cajaCirculo.height);
		expect(cajaCirculo.width).toBe(120);
		expect(cajaCirculo.x + cajaCirculo.width).toBe(180);
		expect(cajaCirculo.y + cajaCirculo.height).toBe(180);

		const imagen: ElementoEditor = {
			id: 2,
			type: 'image',
			url: '/foto.png',
			x: 50,
			y: 50,
			width: 200,
			height: 100,
			z: 1
		};
		const cajaImagen = redimensionar(imagen, 'bl', -100, 0);
		expect(cajaImagen.width).toBeCloseTo(300, 5);
		expect(cajaImagen.height).toBeCloseTo(150, 5);
		expect(cajaImagen.x + cajaImagen.width).toBeCloseTo(250, 5);
		expect(cajaImagen.y).toBe(50);

		const imagenMinima = redimensionar(imagen, 'tl', 500, 500);
		expect(imagenMinima.width / imagenMinima.height).toBeCloseTo(2, 5);
		expect(imagenMinima.height).toBeGreaterThanOrEqual(TAMANO_MINIMO);
		expect(imagenMinima.x + imagenMinima.width).toBeCloseTo(250, 5);
		expect(imagenMinima.y + imagenMinima.height).toBeCloseTo(150, 5);
	});

	it('ajusta la rotación cada 45 grados a menos de 5 grados incluido el paso 355-360-0', () => {
		const centro = { x: 0, y: 0 };
		const inicio = puntoEnAngulo(0);

		expect(calcularRotacion(centro, inicio, puntoEnAngulo(42), 0)).toBe(45);
		expect(calcularRotacion(centro, inicio, puntoEnAngulo(48), 0)).toBe(45);
		expect(calcularRotacion(centro, inicio, puntoEnAngulo(50), 0)).toBe(50);

		expect(calcularRotacion(centro, inicio, puntoEnAngulo(356), 0)).toBe(0);
		expect(calcularRotacion(centro, inicio, puntoEnAngulo(359), 0)).toBe(0);
		expect(calcularRotacion(centro, inicio, puntoEnAngulo(4), 0)).toBe(0);
		expect(calcularRotacion(centro, inicio, puntoEnAngulo(355), 0)).toBe(355);
		expect(calcularRotacion(centro, inicio, puntoEnAngulo(5), 0)).toBe(5);
	});

	it('redimensiona los lados t, r, b y l modificando solo su eje y dejando fijo el lado opuesto', () => {
		const el = crearRectangulo({ x: 100, y: 200, width: 80, height: 60 });
		const derechaOriginal = el.x + el.width;
		const abajoOriginal = el.y + el.height;

		expect(redimensionar(el, 'r', 30, 50)).toEqual({ x: 100, y: 200, width: 110, height: 60 });
		expect(redimensionar(el, 'b', 50, 25)).toEqual({ x: 100, y: 200, width: 80, height: 85 });

		const izq = redimensionar(el, 'l', 200, 50);
		expect(izq).toEqual({ x: derechaOriginal - TAMANO_MINIMO, y: 200, width: TAMANO_MINIMO, height: 60 });

		const arriba = redimensionar(el, 't', 50, 200);
		expect(arriba).toEqual({ x: 100, y: abajoOriginal - TAMANO_MINIMO, width: 80, height: TAMANO_MINIMO });
	});

	it('mantiene proporción y lado opuesto quieto al redimensionar círculos e imágenes por un lado', () => {
		const circulo = crearRectangulo({
			shapeType: 'circle',
			x: 100,
			y: 100,
			width: 80,
			height: 80
		});
		const circuloIzq = redimensionar(circulo, 'l', -20, 99);
		expect(circuloIzq).toEqual({ x: 80, y: 100, width: 100, height: 100 });
		expect(circuloIzq.x + circuloIzq.width).toBe(180);

		const circuloArriba = redimensionar(circulo, 't', 99, 200);
		expect(circuloArriba.width).toBe(TAMANO_MINIMO);
		expect(circuloArriba.height).toBe(TAMANO_MINIMO);
		expect(circuloArriba.y + circuloArriba.height).toBe(180);

		const imagen: ElementoEditor = {
			id: 2,
			type: 'image',
			url: '/foto.png',
			x: 50,
			y: 50,
			width: 200,
			height: 100,
			z: 1
		};
		const imagenDer = redimensionar(imagen, 'r', 100, 500);
		expect(imagenDer.width).toBeCloseTo(300, 5);
		expect(imagenDer.height).toBeCloseTo(150, 5);
		expect(imagenDer.x).toBe(50);

		const imagenArriba = redimensionar(imagen, 't', 500, -50);
		expect(imagenArriba.width).toBeCloseTo(300, 5);
		expect(imagenArriba.height).toBeCloseTo(150, 5);
		expect(imagenArriba.y + imagenArriba.height).toBeCloseTo(150, 5);
	});

	it('lanza errores claros ante parámetros inválidos', () => {
		const el = crearRectangulo();
		expect(() => moverVarios([el], [1], Number.NaN, 0)).toThrow(/finitos/i);
		expect(() => redimensionar(el, 'xx' as Esquina, 10, 10)).toThrow(/esquina/i);
		expect(() => redimensionar(el, 'br', 10, 10, 0)).toThrow(/positivo/i);
		expect(() =>
			calcularRotacion({ x: Number.NaN, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }, 0)
		).toThrow(/centro/i);
	});
});
