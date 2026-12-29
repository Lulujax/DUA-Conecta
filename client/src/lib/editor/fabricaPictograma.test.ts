import { describe, expect, it } from 'vitest';
import { crearPictograma, type DatosPictograma } from './fabrica';

const PICTOGRAMA_COMER: DatosPictograma = {
	id: 2349,
	palabra: 'comer',
	url: 'https://static.arasaac.org/pictograms/2349/2349_500.png'
};

describe('crearPictograma', () => {
	it('crea imagen de 120x120 con campo pictogram y texto centrado debajo en el mismo grupo', () => {
		const elementos = crearPictograma(PICTOGRAMA_COMER, 7, true);
		expect(elementos).toHaveLength(2);

		const [imagen, texto] = elementos;
		expect(imagen).toMatchObject({
			type: 'image',
			url: PICTOGRAMA_COMER.url,
			width: 120,
			height: 120,
			z: 7,
			pictogram: 2349
		});
		expect(texto).toMatchObject({
			type: 'text',
			content: 'comer',
			x: imagen.x,
			width: 120,
			textAlign: 'center',
			z: 8
		});
		expect(texto.y).toBeGreaterThan(imagen.y + imagen.height);
		expect(imagen.group).toBeDefined();
		expect(texto.group).toBe(imagen.group);
		expect(imagen.id).not.toBe(texto.id);
	});

	it('crea solo la imagen de 120x120 sin grupo cuando conPalabra es falso', () => {
		const elementos = crearPictograma(
			{ id: 100, palabra: '  ', url: '  https://ejemplo.test/100.png  ' },
			3,
			false
		);
		expect(elementos).toHaveLength(1);
		expect(elementos[0]).toMatchObject({
			type: 'image',
			url: 'https://ejemplo.test/100.png',
			width: 120,
			height: 120,
			z: 3,
			pictogram: 100
		});
		expect(elementos[0].group).toBeUndefined();
	});

	it('valida precondiciones y lanza errores claros en español', () => {
		expect(() => crearPictograma(null as unknown as DatosPictograma, 1)).toThrow(/pictograma/i);
		expect(() => crearPictograma({ ...PICTOGRAMA_COMER, id: 0 }, 1)).toThrow(/entero positivo/i);
		expect(() => crearPictograma({ ...PICTOGRAMA_COMER, id: 1.5 }, 1)).toThrow(/entero positivo/i);
		expect(() => crearPictograma({ ...PICTOGRAMA_COMER, url: '  ' }, 1)).toThrow(/dirección/i);
		expect(() => crearPictograma({ ...PICTOGRAMA_COMER, palabra: '  ' }, 1, true)).toThrow(
			/palabra/i
		);
		expect(() => crearPictograma(PICTOGRAMA_COMER, Number.NaN)).toThrow(/capa/i);
		expect(() => crearPictograma(PICTOGRAMA_COMER, 1, 'si' as unknown as boolean)).toThrow(
			/booleana/i
		);
	});
});
