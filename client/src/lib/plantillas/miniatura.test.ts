import { describe, expect, it } from 'vitest';
import { obtenerMiniatura } from './miniatura';

describe('obtenerMiniatura', () => {
	it('usa la versión liviana de una plantilla conocida', () => {
		expect(obtenerMiniatura('/thumbnail-conteo-es.jpg')).toBe('/miniaturas/conteo-es.webp');
	});

	it('devuelve null si no hay imagen', () => {
		expect(obtenerMiniatura('')).toBeNull();
		expect(obtenerMiniatura(null)).toBeNull();
	});

	it('deja igual una ruta que no sigue el patrón', () => {
		expect(obtenerMiniatura('data:image/jpeg;base64,abc')).toBe('data:image/jpeg;base64,abc');
		expect(obtenerMiniatura('/../thumbnail-x.jpg')).toBe('/../thumbnail-x.jpg');
	});
});
