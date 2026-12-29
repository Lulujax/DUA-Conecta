import { describe, expect, it } from 'vitest';
import { CREDITO_PICTOGRAMAS, necesitaCredito } from './creditoPictogramas';
import type { ElementoEditor } from './tipos';

const TEXTO: ElementoEditor = {
	id: 1,
	type: 'text',
	x: 10,
	y: 10,
	width: 120,
	height: 30,
	z: 1,
	content: 'Comer'
};

const FOTO: ElementoEditor = {
	id: 2,
	type: 'image',
	url: '/foto.png',
	x: 10,
	y: 50,
	width: 120,
	height: 120,
	z: 2
};

const PICTOGRAMA: ElementoEditor = {
	id: 3,
	type: 'image',
	url: '/api/pictograms/2349',
	x: 150,
	y: 50,
	width: 120,
	height: 120,
	z: 3,
	pictogram: 2349
};

describe('creditoPictogramas', () => {
	it('contiene el texto exacto requerido por la licencia de ARASAAC', () => {
		expect(CREDITO_PICTOGRAMAS).toBe(
			'Pictogramas: Sergio Palao. Origen: ARASAAC (arasaac.org). Licencia: CC BY-NC-SA. Propiedad: Gobierno de Aragón.'
		);
	});

	it('detecta si la hoja tiene al menos un pictograma válido y desaparece al quitarlo', () => {
		expect(necesitaCredito([])).toBe(false);
		expect(necesitaCredito([TEXTO, FOTO])).toBe(false);
		expect(necesitaCredito([TEXTO, FOTO, PICTOGRAMA])).toBe(true);
		expect(necesitaCredito([PICTOGRAMA])).toBe(true);
	});

	it('ignora identificadores inválidos o pictogram en elementos que no son imágenes', () => {
		expect(necesitaCredito([{ ...FOTO, pictogram: 0 }])).toBe(false);
		expect(necesitaCredito([{ ...FOTO, pictogram: -10 }])).toBe(false);
		expect(necesitaCredito([{ ...FOTO, pictogram: 1.5 }])).toBe(false);
		expect(necesitaCredito([{ ...TEXTO, pictogram: 2349 }])).toBe(false);
	});

	it('lanza error claro si la lista de elementos no es un arreglo', () => {
		expect(() => necesitaCredito(null as unknown as ElementoEditor[])).toThrow(/arreglo/i);
	});
});
