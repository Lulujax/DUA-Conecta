import { describe, expect, it } from 'vitest';
import {
	crearFilaPictogramas,
	separarFrase,
	type CasillaPictograma,
	type ElementoConPictograma
} from './frasePictogramas';
import { ALTO_HOJA, ANCHO_HOJA } from './tipos';

describe('frasePictogramas', () => {
	it('separa la frase omitiendo búsqueda en artículos, preposiciones, conjunciones y pronombres átonos', () => {
		expect(separarFrase('Me lavo las manos')).toEqual([
			{ texto: 'Me', buscar: null },
			{ texto: 'lavo', buscar: 'lavo' },
			{ texto: 'las', buscar: null },
			{ texto: 'manos', buscar: 'manos' }
		]);

		expect(separarFrase('El niño y la niña van de paseo por el parque.')).toEqual([
			{ texto: 'El', buscar: null },
			{ texto: 'niño', buscar: 'niño' },
			{ texto: 'y', buscar: null },
			{ texto: 'la', buscar: null },
			{ texto: 'niña', buscar: 'niña' },
			{ texto: 'van', buscar: 'van' },
			{ texto: 'de', buscar: null },
			{ texto: 'paseo', buscar: 'paseo' },
			{ texto: 'por', buscar: null },
			{ texto: 'el', buscar: null },
			{ texto: 'parque.', buscar: 'parque' }
		]);
	});

	it('conserva los signos en texto, los quita en buscar y distingue tildes diacríticas', () => {
		expect(separarFrase('¡Hola, él toma té y sí come más!')).toEqual([
			{ texto: '¡Hola,', buscar: 'hola' },
			{ texto: 'él', buscar: 'él' },
			{ texto: 'toma', buscar: 'toma' },
			{ texto: 'té', buscar: 'té' },
			{ texto: 'y', buscar: null },
			{ texto: 'sí', buscar: 'sí' },
			{ texto: 'come', buscar: 'come' },
			{ texto: 'más!', buscar: 'más' }
		]);
	});

	it('rechaza frases vacías, solo signos o con más de 12 palabras', () => {
		expect(() => separarFrase('')).toThrow(/al menos una palabra/i);
		expect(() => separarFrase('   \t\n  ')).toThrow(/al menos una palabra/i);
		expect(() => separarFrase('¡! ...')).toThrow(/al menos una palabra/i);
		expect(() =>
			separarFrase('uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece')
		).toThrow(/máximo 12/i);
	});

	it('crea casillas de 100 de ancho, imagen de 84x84 con campo pictogram y palabra debajo, agrupadas', () => {
		const casillas: CasillaPictograma[] = [
			{ texto: 'Me', pictograma: null },
			{ texto: 'lavo', pictograma: { id: 2443, url: 'https://api.arasaac.org/v1/pictograms/2443' } },
			{ texto: 'las', pictograma: null },
			{ texto: 'manos', pictograma: { id: 2461, url: 'https://api.arasaac.org/v1/pictograms/2461' } }
		];

		const elementos: ElementoConPictograma[] = crearFilaPictogramas(casillas, 20);
		expect(elementos).toHaveLength(6);

		const grupos = new Set(elementos.map((el) => el.group));
		expect(grupos.size).toBe(1);

		const ids = new Set(elementos.map((el) => el.id));
		expect(ids.size).toBe(elementos.length);

		elementos.forEach((el, indice) => {
			expect(el.z).toBe(20 + indice);
			expect(el.x).toBeGreaterThanOrEqual(40);
			expect(el.x + el.width).toBeLessThanOrEqual(ANCHO_HOJA - 40);
			expect(el.y).toBeGreaterThanOrEqual(40);
			expect(el.y + el.height).toBeLessThanOrEqual(ALTO_HOJA - 40);
		});

		const imagenes = elementos.filter((el) => el.type === 'image');
		expect(imagenes).toHaveLength(2);
		expect(imagenes[0].width).toBe(84);
		expect(imagenes[0].height).toBe(84);
		expect(imagenes[0].pictogram).toBe(2443);
		expect(imagenes[1].pictogram).toBe(2461);

		const textos = elementos.filter((el) => el.type === 'text');
		expect(textos).toHaveLength(4);
		expect(textos.map((el) => el.content)).toEqual(['Me', 'lavo', 'las', 'manos']);
		for (const texto of textos) {
			expect(texto.width).toBe(100);
			expect(texto.y).toBeGreaterThan(imagenes[0].y + imagenes[0].height);
		}
		expect(textos[1].x).toBeGreaterThan(textos[0].x);
		expect(textos[2].x).toBeGreaterThan(textos[1].x);
		expect(textos[3].x).toBeGreaterThan(textos[2].x);
	});

	it('distribuye hasta 6 casillas por fila y continúa en una segunda fila al pasar de 6', () => {
		const casillas: CasillaPictograma[] = Array.from({ length: 8 }, (_, indice) => ({
			texto: `p${indice + 1}`,
			pictograma: { id: 100 + indice, url: `https://ejemplo.test/${indice}.png` }
		}));

		const elementos = crearFilaPictogramas(casillas, 1);
		const textos = elementos.filter((el) => el.type === 'text');
		expect(textos).toHaveLength(8);

		const yPrimeraFila = textos[0].y;
		for (let i = 0; i < 6; i++) {
			expect(textos[i].y).toBe(yPrimeraFila);
		}
		expect(textos[6].y).toBeGreaterThan(yPrimeraFila);
		expect(textos[7].y).toBe(textos[6].y);
		expect(textos[6].x).toBe(textos[0].x);
		expect(textos[7].x).toBe(textos[1].x);
	});

	it('valida casillas vacías, exceso de 12, capa inicial y datos del pictograma', () => {
		expect(() => crearFilaPictogramas([], 1)).toThrow(/al menos una casilla/i);
		expect(() => crearFilaPictogramas([{ texto: 'sol', pictograma: null }], Number.NaN)).toThrow(
			/capa/i
		);
		expect(() => crearFilaPictogramas([{ texto: '  ', pictograma: null }], 1)).toThrow(/palabra/i);
		expect(() =>
			crearFilaPictogramas([{ texto: 'sol', pictograma: { id: 0, url: 'https://x.test/1.png' } }], 1)
		).toThrow(/identificador/i);
		expect(() =>
			crearFilaPictogramas([{ texto: 'sol', pictograma: { id: 1, url: '  ' } }], 1)
		).toThrow(/dirección/i);
	});
});
