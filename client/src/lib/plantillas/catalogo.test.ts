import { describe, expect, it } from 'vitest';
import { leerPaginaPlantillas, rutaPlantillas } from './catalogo';

describe('rutaPlantillas', () => {
	it('arma la dirección con página, área y búsqueda', () => {
		expect(rutaPlantillas({ pagina: 2, limite: 8, categoria: 'Inglés', busqueda: ' reloj ' })).toBe(
			'/templates?pagina=2&limite=8&categoria=Ingl%C3%A9s&busqueda=reloj'
		);
	});

	it('sin criterios pide la primera página de todas', () => {
		expect(rutaPlantillas()).toBe('/templates?pagina=1&limite=24');
		expect(rutaPlantillas({ categoria: 'Todas', busqueda: '   ', soloFavoritas: false })).toBe(
			'/templates?pagina=1&limite=24'
		);
	});

	it('agrega favoritas=1 cuando se pide solo favoritas', () => {
		expect(
			rutaPlantillas({ pagina: 2, categoria: 'Conducta', busqueda: 'calma', soloFavoritas: true })
		).toBe('/templates?pagina=2&limite=24&categoria=Conducta&busqueda=calma&favoritas=1');
	});

	it('rechaza páginas y límites inválidos', () => {
		expect(() => rutaPlantillas({ pagina: 0 })).toThrow('página');
		expect(() => rutaPlantillas({ limite: 1.5 })).toThrow('límite');
	});
});

describe('leerPaginaPlantillas', () => {
	it('devuelve la lista y el total', () => {
		const plantillas = [{ id: 1, name: 'Suma' }];
		expect(leerPaginaPlantillas({ templates: plantillas, total: 3000 })).toEqual({ plantillas, total: 3000 });
	});

	it('usa el tamaño de la lista si no llega el total', () => {
		expect(leerPaginaPlantillas({ templates: [] })).toEqual({ plantillas: [], total: 0 });
	});

	it('falla si la respuesta no trae una lista', () => {
		expect(() => leerPaginaPlantillas(null)).toThrow('lista de plantillas');
		expect(() => leerPaginaPlantillas({ templates: 'no' })).toThrow('lista de plantillas');
	});
});
