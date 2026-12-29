import { beforeEach, describe, expect, it, vi } from 'vitest';

const { get } = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('$lib/api', () => ({ api: { get } }));

import { CREDITO_PICTOGRAMAS } from './creditoPictogramas';
import { buscarPictogramas, mapearConLimite } from './pictogramas';

describe('pictogramas', () => {
	beforeEach(() => {
		get.mockReset();
	});

	it('consulta la ruta de pictogramas con límite, limpia entradas inválidas y conserva el crédito', async () => {
		get.mockResolvedValue({
			status: 200,
			credito: 'Crédito ARASAAC personalizado',
			pictogramas: [
				{ id: 2349, palabra: ' comer ', url: ' https://static.arasaac.org/pictograms/2349/2349_500.png ' },
				{ id: 0, palabra: 'invalido', url: 'https://x.test/0.png' },
				{ id: 12, palabra: '', url: 'https://x.test/12.png' }
			]
		});

		const resultado = await buscarPictogramas('  comer pan ', 24);

		expect(get).toHaveBeenCalledWith('/api/pictogramas?busqueda=comer%20pan&limite=24');
		expect(resultado.error).toBeUndefined();
		expect(resultado.credito).toBe('Crédito ARASAAC personalizado');
		expect(resultado.pictogramas).toEqual([
			{
				id: 2349,
				palabra: 'comer',
				url: 'https://static.arasaac.org/pictograms/2349/2349_500.png'
			}
		]);
	});

	it('devuelve error y crédito por defecto cuando el servidor falla', async () => {
		get.mockResolvedValue({
			error: 'El banco de pictogramas no respondió.',
			status: 502
		});

		const resultado = await buscarPictogramas('agua');
		expect(resultado).toEqual({
			pictogramas: [],
			credito: CREDITO_PICTOGRAMAS,
			error: 'El banco de pictogramas no respondió.',
			status: 502
		});
	});

	it('ejecuta tareas en paralelo respetando el límite máximo de concurrencia y el orden', async () => {
		let enCurso = 0;
		let maximoEnCurso = 0;

		const entrada = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
		const salida = await mapearConLimite(entrada, 4, async (valor) => {
			enCurso += 1;
			maximoEnCurso = Math.max(maximoEnCurso, enCurso);
			await new Promise((resolve) => setTimeout(resolve, (11 - valor) * 2));
			enCurso -= 1;
			return valor * 10;
		});

		expect(maximoEnCurso).toBeLessThanOrEqual(4);
		expect(maximoEnCurso).toBeGreaterThan(1);
		expect(salida).toEqual([10, 20, 30, 40, 50, 60, 70, 80, 90, 100]);
	});

	it('valida precondiciones y lanza errores claros', async () => {
		await expect(buscarPictogramas('   ')).rejects.toThrow(/palabra/i);
		await expect(buscarPictogramas('sol', 0)).rejects.toThrow(/límite/i);
		await expect(mapearConLimite([], 0, async () => 1)).rejects.toThrow(/concurrencia/i);
		await expect(
			mapearConLimite(null as unknown as number[], 4, async () => 1)
		).rejects.toThrow(/arreglo/i);
	});
});
