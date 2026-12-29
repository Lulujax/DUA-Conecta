import { describe, expect, it } from 'vitest';
import {
	crearForma,
	crearImagen,
	crearTexto,
	duplicar,
	generarId,
	siguienteCapa
} from './fabrica';
import type { TipoForma } from './tipos';

describe('fabrica', () => {
	it('crea texto, forma, imagen y duplica elementos con capas e ids nuevos', () => {
		const texto = crearTexto(1);
		const circulo = crearForma('circle', 2);
		const linea = crearForma('line', 3);
		const imagen = crearImagen('/mano_1.png', 120, 80, 10, 20, 4);

		expect(texto.type).toBe('text');
		expect(circulo.fill).toBe('#EEEEEE');
		expect(linea.fill).toBeNull();
		expect(imagen).toMatchObject({ type: 'image', url: '/mano_1.png', width: 120, height: 80 });
		expect(siguienteCapa([texto, circulo, linea, imagen])).toBe(5);

		const copias = duplicar([texto, imagen], 5, 12);
		expect(copias).toHaveLength(2);
		expect(copias[0].id).not.toBe(texto.id);
		expect(copias[0].x).toBe(texto.x + 12);
		expect(copias[0].z).toBe(5);
		expect(copias[1].z).toBe(6);
	});

	it('genera 5000 identificadores consecutivos completamente únicos y maneja lista vacía', () => {
		const ids = new Set<number>();
		for (let i = 0; i < 5000; i++) {
			ids.add(generarId());
		}
		expect(ids.size).toBe(5000);
		expect(siguienteCapa([])).toBe(1);
	});

	it('valida precondiciones y lanza errores claros', () => {
		expect(() => crearForma('estrella' as TipoForma, 1)).toThrow(/tipo de forma/i);
		expect(() => crearImagen('', 100, 100, 0, 0, 1)).toThrow(/dirección/i);
		expect(() => crearImagen('/a.png', 0, 100, 0, 0, 1)).toThrow(/positiv/i);
		expect(() => crearTexto(Number.NaN)).toThrow(/capa/i);
	});
});
