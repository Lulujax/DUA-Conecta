import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('$app/environment', () => ({ browser: true }));
vi.mock('$env/static/public', () => ({ PUBLIC_API_URL: 'http://api.prueba' }));

import {
	TAMANO_MAXIMO_IMAGEN,
	ajustarTamano,
	descargarImagenExterna,
	leerImagenSubida
} from './imagenes';

describe('imagenes', () => {
	beforeEach(() => {
		localStorage.clear();
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
	});

	it('ajusta tamaño manteniendo la proporción real y sin agrandar imágenes pequeñas', () => {
		expect(ajustarTamano(1000, 500, 200)).toEqual({ width: 200, height: 100 });
		expect(ajustarTamano(400, 800, 200)).toEqual({ width: 100, height: 200 });
		expect(ajustarTamano(120, 80, 200)).toEqual({ width: 120, height: 80 });
		expect(ajustarTamano(200, 200, 200)).toEqual({ width: 200, height: 200 });
	});

	it('descarga imágenes externas mediante el proxy con el token de autorización y devuelve data URL', async () => {
		localStorage.setItem('auth_token', 'tok-123');
		const fetchMock = vi.fn().mockResolvedValue({
			ok: true,
			status: 200,
			blob: async () => new Blob(['datos'], { type: 'image/png' })
		});
		vi.stubGlobal('fetch', fetchMock);

		const resultado = await descargarImagenExterna('https://cdn.pixabay.com/foto.png');

		expect(resultado.startsWith('data:image/png;base64,')).toBe(true);
		expect(fetchMock).toHaveBeenCalledTimes(1);
		const [urlLlamada, opciones] = fetchMock.mock.calls[0] as [string, RequestInit];
		expect(urlLlamada).toBe(
			'http://api.prueba/api/image-proxy?url=https%3A%2F%2Fcdn.pixabay.com%2Ffoto.png'
		);
		expect((opciones.headers as Record<string, string>)['Authorization']).toBe('Bearer tok-123');
	});

	it('rechaza archivos que no sean imágenes, estén vacíos o superen 15 MB', async () => {
		const pdf = new File(['contenido'], 'archivo.pdf', { type: 'application/pdf' });
		await expect(leerImagenSubida(pdf)).rejects.toThrow(/imagen/i);

		const vacio = new File([], 'vacio.png', { type: 'image/png' });
		await expect(leerImagenSubida(vacio)).rejects.toThrow(/vacío/i);

		const gigante = new File(['x'], 'enorme.jpg', { type: 'image/jpeg' });
		Object.defineProperty(gigante, 'size', { value: TAMANO_MAXIMO_IMAGEN + 1 });
		await expect(leerImagenSubida(gigante)).rejects.toThrow(/15 MB/i);
	});

	it('lanza errores claros ante dimensiones o descargas inválidas', async () => {
		expect(() => ajustarTamano(0, 100, 200)).toThrow(/positiv/i);
		expect(() => ajustarTamano(100, -10, 200)).toThrow(/positiv/i);
		expect(() => ajustarTamano(100, 100, 0)).toThrow(/positiv/i);

		await expect(descargarImagenExterna('ftp://ejemplo.com/a.png')).rejects.toThrow(/HTTP/i);

		vi.stubGlobal(
			'fetch',
			vi.fn().mockResolvedValue({
				ok: false,
				status: 502
			})
		);
		await expect(descargarImagenExterna('https://cdn.pixabay.com/rota.png')).rejects.toThrow(
			/502/
		);
	});
});
