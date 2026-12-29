import { describe, expect, it } from 'vitest';
import {
	crearBloqueApoyo,
	LIMITES_APOYO,
	type TipoBloqueApoyo
} from './bloquesApoyo';
import { ALTO_HOJA, ANCHO_HOJA, type ElementoEditor } from './tipos';

const MARGEN = 40;

const TODOS_LOS_TIPOS: readonly TipoBloqueApoyo[] = [
	'rutina',
	'primero-despues',
	'tablero-fichas',
	'tarjetas'
];

function seEnciman(a: ElementoEditor, b: ElementoEditor): boolean {
	return (
		a.x < b.x + b.width &&
		a.x + a.width > b.x &&
		a.y < b.y + b.height &&
		a.y + a.height > b.y
	);
}

function textoDentroDeForma(texto: ElementoEditor, forma: ElementoEditor): boolean {
	return (
		texto.x >= forma.x &&
		texto.x + texto.width <= forma.x + forma.width &&
		texto.y >= forma.y &&
		texto.y + texto.height <= forma.y + forma.height
	);
}

function textoSinEtiquetas(html: string): string {
	return html.replace(/<[^>]+>/g, '');
}

function verificarInvariantes(elementos: readonly ElementoEditor[], zInicial: number): void {
	expect(elementos.length).toBeGreaterThan(0);

	const ids = new Set(elementos.map((el) => el.id));
	expect(ids.size).toBe(elementos.length);

	const grupos = new Set(elementos.map((el) => el.group));
	expect(grupos.size).toBe(1);
	expect(Number.isFinite(elementos[0].group)).toBe(true);

	elementos.forEach((el, indice) => {
		expect(el.z).toBe(zInicial + indice);
		expect(el.x).toBeGreaterThanOrEqual(MARGEN);
		expect(el.x + el.width).toBeLessThanOrEqual(ANCHO_HOJA - MARGEN);
		expect(el.y).toBeGreaterThanOrEqual(MARGEN);
		expect(el.y + el.height).toBeLessThanOrEqual(ALTO_HOJA - MARGEN);

		if (el.type === 'text') {
			expect(el.fontFamily).toBe('Arial');
			const plano = textoSinEtiquetas(el.content ?? '');
			const factor = ((el.fontSize ?? 16) / 16) * 8.5;
			expect(plano.length * factor).toBeLessThanOrEqual(el.width);
		}
	});

	for (let i = 0; i < elementos.length; i++) {
		for (let j = i + 1; j < elementos.length; j++) {
			const a = elementos[i];
			const b = elementos[j];
			if (!seEnciman(a, b)) {
				continue;
			}
			const permitido =
				(a.type === 'text' && b.type === 'shape' && textoDentroDeForma(a, b)) ||
				(b.type === 'text' && a.type === 'shape' && textoDentroDeForma(b, a));
			expect(permitido).toBe(true);
		}
	}
}

describe('bloquesApoyo', () => {
	it('exporta los límites esperados para rutina, fichas y tarjetas', () => {
		expect(LIMITES_APOYO).toEqual({
			rutina: { minimo: 3, maximo: 8, defecto: 5 },
			'tablero-fichas': { minimo: 3, maximo: 10, defecto: 5 },
			tarjetas: { minimo: 2, maximo: 12, defecto: 6 }
		});
	});

	it('crea todos los bloques por defecto dentro de la hoja, agrupados y sin encimarse', () => {
		for (const tipo of TODOS_LOS_TIPOS) {
			const elementos = crearBloqueApoyo(tipo, 10);
			verificarInvariantes(elementos, 10);
		}
	});

	it('crea rutina del día con 3 a 8 pasos, espacio de dibujo, texto y casilla de hecho', () => {
		for (let pasos = LIMITES_APOYO.rutina.minimo; pasos <= LIMITES_APOYO.rutina.maximo; pasos++) {
			const elementos = crearBloqueApoyo('rutina', 1, pasos);
			verificarInvariantes(elementos, 1);
			const cuadros = elementos.filter(
				(el) => el.type === 'shape' && el.shapeType === 'rectangle' && el.fill === null
			);
			expect(cuadros).toHaveLength(pasos * 2);
		}
	});

	it('crea primero / después con dos cuadros vacíos iguales y textos editables', () => {
		const elementos = crearBloqueApoyo('primero-despues', 5);
		verificarInvariantes(elementos, 5);
		const cuadros = elementos.filter(
			(el) => el.type === 'shape' && el.shapeType === 'rectangle' && el.fill === null
		);
		expect(cuadros).toHaveLength(2);
		expect(cuadros[0].width).toBe(cuadros[1].width);
		expect(cuadros[0].height).toBe(cuadros[1].height);
		const textos = elementos.filter((el) => el.type === 'text').map((el) => el.content);
		expect(textos).toContain('<b>Primero</b>');
		expect(textos).toContain('<b>Después</b>');
	});

	it('crea tablero de fichas con 3 a 10 espacios, meta y premio', () => {
		for (
			let fichas = LIMITES_APOYO['tablero-fichas'].minimo;
			fichas <= LIMITES_APOYO['tablero-fichas'].maximo;
			fichas++
		) {
			const elementos = crearBloqueApoyo('tablero-fichas', 1, fichas);
			verificarInvariantes(elementos, 1);
			const circulos = elementos.filter(
				(el) => el.type === 'shape' && el.shapeType === 'circle' && el.fill === null
			);
			expect(circulos).toHaveLength(fichas);
			const cuadrosPremio = elementos.filter(
				(el) => el.type === 'shape' && el.shapeType === 'rectangle' && el.fill === null
			);
			expect(cuadrosPremio).toHaveLength(1);
		}
	});

	it('crea de 2 a 12 tarjetas iguales con contorno punteado dashed y cuadro de dibujo', () => {
		for (
			let cantidad = LIMITES_APOYO.tarjetas.minimo;
			cantidad <= LIMITES_APOYO.tarjetas.maximo;
			cantidad++
		) {
			const elementos = crearBloqueApoyo('tarjetas', 1, cantidad);
			verificarInvariantes(elementos, 1);
			const lineasPunteadas = elementos.filter(
				(el) => el.type === 'shape' && el.shapeType === 'dashed'
			);
			expect(lineasPunteadas).toHaveLength(cantidad * 4);
			const cuadros = elementos.filter(
				(el) => el.type === 'shape' && el.shapeType === 'rectangle' && el.fill === null
			);
			expect(cuadros).toHaveLength(cantidad);
			for (const cuadro of cuadros) {
				expect(cuadro.width).toBe(cuadros[0].width);
				expect(cuadro.height).toBe(cuadros[0].height);
			}
		}
	});

	it('rechaza tipos inválidos, capas no finitas y cantidades fuera de rango o no enteras', () => {
		expect(() => crearBloqueApoyo('otro' as TipoBloqueApoyo, 1)).toThrow(/bloque/i);
		expect(() => crearBloqueApoyo('rutina', Number.NaN)).toThrow(/capa/i);
		expect(() => crearBloqueApoyo('rutina', 1, 2)).toThrow(/entre 3 y 8/i);
		expect(() => crearBloqueApoyo('rutina', 1, 9)).toThrow(/entre 3 y 8/i);
		expect(() => crearBloqueApoyo('rutina', 1, 4.5)).toThrow(/entero/i);
		expect(() => crearBloqueApoyo('tablero-fichas', 1, 2)).toThrow(/entre 3 y 10/i);
		expect(() => crearBloqueApoyo('tablero-fichas', 1, 11)).toThrow(/entre 3 y 10/i);
		expect(() => crearBloqueApoyo('tarjetas', 1, 1)).toThrow(/entre 2 y 12/i);
		expect(() => crearBloqueApoyo('tarjetas', 1, 13)).toThrow(/entre 2 y 12/i);
	});
});
