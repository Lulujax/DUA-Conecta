import { describe, expect, it } from 'vitest';
import { normalizarElementos } from './normalizar';

describe('normalizar', () => {
	it('acepta arreglo o JSON, asigna z, corrige ids duplicados y convierte isBold a <b>', () => {
		const entrada = JSON.stringify([
			{ id: 10, type: 'text', content: 'Título', x: 10, y: 10, width: 100, height: 30, isBold: true },
			{ id: 10, type: 'text', content: '<b>Ya negrita</b>', x: 10, y: 50, width: 100, height: 30, isBold: true },
			{ id: 20, type: 'shape', shapeType: 'rectangle', x: 0, y: 0, width: 50, height: 50 }
		]);

		const resultado = normalizarElementos(entrada);
		expect(resultado).toHaveLength(3);
		expect(resultado[0].id).toBe(10);
		expect(resultado[1].id).not.toBe(10);
		expect(resultado[0].content).toBe('<b>Título</b>');
		expect(resultado[1].content).toBe('<b>Ya negrita</b>');
		expect('isBold' in resultado[0]).toBe(false);
		expect(resultado[0].z).toBe(1);
		expect(resultado[2].z).toBe(3);
	});

	it('no envuelve contenido vacío con isBold y descarta elementos inválidos', () => {
		const resultado = normalizarElementos([
			{ id: 1, type: 'text', content: '   ', x: 0, y: 0, width: 50, height: 20, isBold: true },
			null,
			{ id: 2, type: 'desconocido', x: 0, y: 0, width: 50, height: 50 },
			{ id: 3, type: 'image', url: '', x: 0, y: 0, width: 50, height: 50 },
			{ id: 4, type: 'shape', shapeType: 'rectangle', x: 0, y: 0, width: -10, height: 50 },
			{ id: 5, type: 'shape', shapeType: 'line', x: 10, y: 10, width: 0, height: 10 }
		]);

		expect(resultado).toHaveLength(2);
		expect(resultado[0].content).toBe('   ');
		expect('isBold' in resultado[0]).toBe(false);
		expect(resultado[1].id).toBe(5);
	});

	it('acepta trazos válidos, nuevas formas, locked y group y descarta lo inválido sin romper el resto', () => {
		const puntosLimite = Array.from({ length: 20000 }, (_, i) => (i % 2 === 0 ? 0.1 : 0.2));
		const puntosExcedidos = Array.from({ length: 20002 }, () => 0.5);

		const resultado = normalizarElementos([
			{
				id: 100,
				type: 'drawing',
				x: 10,
				y: 20,
				width: 80,
				height: 40,
				points: [0, 0, 1, 1],
				stroke: '#222222',
				strokeWidth: 3,
				locked: true,
				group: 55
			},
			{
				id: 101,
				type: 'drawing',
				x: 0,
				y: 0,
				width: 50,
				height: 50,
				points: puntosLimite
			},
			{
				id: 102,
				type: 'drawing',
				x: 0,
				y: 0,
				width: 50,
				height: 50,
				points: []
			},
			{
				id: 103,
				type: 'drawing',
				x: 0,
				y: 0,
				width: 50,
				height: 50,
				points: [0.1, 0.2, 0.3]
			},
			{
				id: 104,
				type: 'drawing',
				x: 0,
				y: 0,
				width: 50,
				height: 50,
				points: [0.1, Number.NaN]
			},
			{
				id: 105,
				type: 'drawing',
				x: 0,
				y: 0,
				width: 50,
				height: 50,
				points: puntosExcedidos
			},
			{
				id: 106,
				type: 'shape',
				shapeType: 'star',
				x: 10,
				y: 10,
				width: 60,
				height: 60,
				locked: 'si',
				group: Number.NaN
			}
		]);

		expect(resultado).toHaveLength(3);
		expect(resultado[0]).toMatchObject({
			id: 100,
			type: 'drawing',
			points: [0, 0, 1, 1],
			stroke: '#222222',
			strokeWidth: 3,
			locked: true,
			group: 55
		});
		expect(resultado[1].id).toBe(101);
		expect(resultado[1].points).toHaveLength(20000);
		expect(resultado[2]).toMatchObject({ id: 106, type: 'shape', shapeType: 'star' });
		expect('locked' in resultado[2]).toBe(false);
		expect('group' in resultado[2]).toBe(false);
	});

	it('devuelve arreglo vacío ante JSON inválido o tipos no soportados', () => {
		expect(normalizarElementos('{no-json')).toEqual([]);
		expect(normalizarElementos('{}')).toEqual([]);
		expect(normalizarElementos(null)).toEqual([]);
		expect(normalizarElementos(123)).toEqual([]);
	});

	it('conserva pictogram y crop válidos solo en imágenes y descarta valores inválidos', () => {
		const resultado = normalizarElementos([
			{
				id: 201,
				type: 'image',
				url: '/picto.png',
				x: 10,
				y: 20,
				width: 100,
				height: 100,
				pictogram: 2349,
				crop: { x: 0.1, y: 0.2, width: 0.5, height: 0.4, extra: 'ignorar' }
			},
			{
				id: 202,
				type: 'image',
				url: '/foto.png',
				x: 10,
				y: 20,
				width: 100,
				height: 100,
				pictogram: 0,
				crop: { x: 0.95, y: 0.95, width: 0.05, height: 0.05 }
			},
			{
				id: 203,
				type: 'image',
				url: '/invalido1.png',
				x: 0,
				y: 0,
				width: 100,
				height: 100,
				pictogram: -3,
				crop: { x: -0.1, y: 0, width: 0.5, height: 0.5 }
			},
			{
				id: 204,
				type: 'image',
				url: '/invalido2.png',
				x: 0,
				y: 0,
				width: 100,
				height: 100,
				pictogram: 1.5,
				crop: { x: 0.6, y: 0, width: 0.5, height: 0.5 }
			},
			{
				id: 205,
				type: 'image',
				url: '/invalido3.png',
				x: 0,
				y: 0,
				width: 100,
				height: 100,
				pictogram: '2349',
				crop: { x: 0, y: 0, width: 0.04, height: 0.5 }
			},
			{
				id: 206,
				type: 'text',
				content: 'Hola',
				x: 0,
				y: 0,
				width: 100,
				height: 30,
				pictogram: 2349,
				crop: { x: 0.1, y: 0.1, width: 0.5, height: 0.5 }
			},
			{
				id: 207,
				type: 'shape',
				shapeType: 'rectangle',
				x: 0,
				y: 0,
				width: 50,
				height: 50,
				pictogram: 10,
				crop: { x: 0, y: 0, width: 1, height: 1 }
			}
		]);

		expect(resultado).toHaveLength(7);
		expect(resultado[0].pictogram).toBe(2349);
		expect(resultado[0].crop).toEqual({ x: 0.1, y: 0.2, width: 0.5, height: 0.4 });
		expect('pictogram' in resultado[1]).toBe(false);
		expect(resultado[1].crop).toEqual({ x: 0.95, y: 0.95, width: 0.05, height: 0.05 });
		expect('pictogram' in resultado[2]).toBe(false);
		expect('crop' in resultado[2]).toBe(false);
		expect('pictogram' in resultado[3]).toBe(false);
		expect('crop' in resultado[3]).toBe(false);
		expect('pictogram' in resultado[4]).toBe(false);
		expect('crop' in resultado[4]).toBe(false);
		expect('pictogram' in resultado[5]).toBe(false);
		expect('crop' in resultado[5]).toBe(false);
		expect('pictogram' in resultado[6]).toBe(false);
		expect('crop' in resultado[6]).toBe(false);
	});

	it('conserva un recorte que toca el borde aunque el redondeo se pase por muy poco', () => {
		const imagen = { id: 1, type: 'image', url: 'https://ejemplo.com/a.png', x: 0, y: 0, width: 100, height: 100 };
		const [elemento] = normalizarElementos([{ ...imagen, crop: { x: 0.7, y: 0, width: 0.3000000000000001, height: 1 } }]);
		expect(elemento.crop?.x).toBe(0.7);
		const [pasado] = normalizarElementos([{ ...imagen, crop: { x: 0.7, y: 0, width: 0.31, height: 1 } }]);
		expect(pasado.crop).toBeUndefined();
	});
});
