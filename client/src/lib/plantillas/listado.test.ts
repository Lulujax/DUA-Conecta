import { describe, expect, it, vi } from 'vitest';
import { crearListadoPlantillas } from './listado.svelte';

function respuesta(desde: number, cantidad: number, total: number) {
	return {
		templates: Array.from({ length: cantidad }, (_, indice) => ({
			id: desde + indice,
			name: `Plantilla ${desde + indice}`
		})),
		total
	};
}

describe('crearListadoPlantillas', () => {
	it('muestra la primera parte y agrega la siguiente debajo', async () => {
		const pedir = vi
			.fn()
			.mockResolvedValueOnce(respuesta(1, 24, 30))
			.mockResolvedValueOnce(respuesta(25, 6, 30));
		const listado = crearListadoPlantillas(pedir);

		await listado.buscar({ busqueda: 'suma' });
		expect(listado.plantillas).toHaveLength(24);
		expect(listado.hayMas).toBe(true);

		await listado.ampliar();
		expect(pedir).toHaveBeenLastCalledWith('/templates?pagina=2&limite=24&busqueda=suma');
		expect(listado.plantillas).toHaveLength(30);
		expect(listado.hayMas).toBe(false);
	});

	it('sin resultados queda vacío y no pide más', async () => {
		const pedir = vi.fn().mockResolvedValue(respuesta(1, 0, 0));
		const listado = crearListadoPlantillas(pedir);
		await listado.buscar();
		await listado.ampliar();
		expect(listado.plantillas).toEqual([]);
		expect(pedir).toHaveBeenCalledTimes(1);
	});

	it('ignora una respuesta vieja que llega tarde', async () => {
		let soltarVieja: (valor: unknown) => void = () => undefined;
		const pedir = vi
			.fn()
			.mockReturnValueOnce(new Promise((resolver) => (soltarVieja = resolver)))
			.mockResolvedValueOnce(respuesta(50, 1, 1));
		const listado = crearListadoPlantillas(pedir);

		const vieja = listado.buscar({ busqueda: 'a' });
		await listado.buscar({ busqueda: 'ab' });
		soltarVieja(respuesta(1, 24, 3000));
		await vieja;

		expect(listado.plantillas.map(({ id }) => id)).toEqual([50]);
		expect(listado.total).toBe(1);
	});

	it('si falla al ampliar conserva lo que ya se ve y permite reintentar', async () => {
		const pedir = vi
			.fn()
			.mockResolvedValueOnce(respuesta(1, 24, 30))
			.mockResolvedValueOnce({ error: 'Sin conexión' })
			.mockResolvedValueOnce(respuesta(25, 6, 30));
		const listado = crearListadoPlantillas(pedir);

		await listado.buscar();
		await listado.ampliar();
		expect(listado.errorAlAmpliar).toBe('Sin conexión');
		expect(listado.plantillas).toHaveLength(24);

		await listado.ampliar();
		expect(listado.errorAlAmpliar).toBe('');
		expect(listado.plantillas).toHaveLength(30);
	});

	it('muestra el error si la primera carga falla', async () => {
		const listado = crearListadoPlantillas(vi.fn().mockRejectedValue(new Error('red')));
		await listado.buscar();
		expect(listado.error).toContain('No se pudieron cargar');
		expect(() => crearListadoPlantillas(null as never)).toThrow('función');
	});

	it('conserva favoritas=1 al buscar y al ampliar páginas', async () => {
		const pedir = vi
			.fn()
			.mockResolvedValueOnce(respuesta(1, 24, 30))
			.mockResolvedValueOnce(respuesta(25, 6, 30));
		const listado = crearListadoPlantillas(pedir);

		await listado.buscar({ categoria: 'Inglés', busqueda: 'reloj', soloFavoritas: true });
		expect(pedir).toHaveBeenLastCalledWith(
			'/templates?pagina=1&limite=24&categoria=Ingl%C3%A9s&busqueda=reloj&favoritas=1'
		);

		await listado.ampliar();
		expect(pedir).toHaveBeenLastCalledWith(
			'/templates?pagina=2&limite=24&categoria=Ingl%C3%A9s&busqueda=reloj&favoritas=1'
		);
	});

	it('permite quitar una plantilla de la lista y restaurarla si falla', async () => {
		const pedir = vi.fn().mockResolvedValueOnce(respuesta(1, 3, 3));
		const listado = crearListadoPlantillas(pedir);

		await listado.buscar({ soloFavoritas: true });
		const restaurar = listado.quitar(2);
		expect(listado.plantillas.map(({ id }) => id)).toEqual([1, 3]);
		expect(listado.total).toBe(2);

		restaurar();
		expect(listado.plantillas.map(({ id }) => id)).toEqual([1, 2, 3]);
		expect(listado.total).toBe(3);
	});
});
