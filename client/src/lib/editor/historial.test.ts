import { describe, expect, it } from 'vitest';
import {
	avanzar,
	crearHistorial,
	puedeAvanzar,
	puedeRetroceder,
	registrar,
	retroceder,
	type Historial
} from './historial';
import { MAXIMO_HISTORIAL } from './tipos';

describe('historial', () => {
	it('registra, retrocede y avanza estados sin mutar el historial previo', () => {
		const inicial = crearHistorial('e0');
		const paso1 = registrar(inicial, 'e1');
		const paso2 = registrar(paso1, 'e2');

		expect(inicial.estados).toEqual(['e0']);
		expect(paso2.estados).toEqual(['e0', 'e1', 'e2']);
		expect(paso2.indice).toBe(2);
		expect(puedeRetroceder(paso2)).toBe(true);
		expect(puedeAvanzar(paso2)).toBe(false);

		const atras = retroceder(paso2);
		expect(atras.indice).toBe(1);
		expect(atras.estados[atras.indice]).toBe('e1');
		expect(puedeAvanzar(atras)).toBe(true);

		const adelante = avanzar(atras);
		expect(adelante.indice).toBe(2);
		expect(adelante.estados[adelante.indice]).toBe('e2');
	});

	it('descarta la rama futura al registrar tras retroceder', () => {
		let h = crearHistorial('a');
		h = registrar(h, 'b');
		h = registrar(h, 'c');
		h = retroceder(h);
		h = registrar(h, 'd');

		expect(h.estados).toEqual(['a', 'b', 'd']);
		expect(h.indice).toBe(2);
		expect(puedeAvanzar(h)).toBe(false);
	});

	it('descarta el estado más viejo al superar el límite de 50 y mantiene el índice en el último', () => {
		let h = crearHistorial('estado-0');
		for (let i = 1; i <= 60; i++) {
			h = registrar(h, `estado-${i}`);
		}

		expect(h.estados.length).toBe(MAXIMO_HISTORIAL);
		expect(h.indice).toBe(MAXIMO_HISTORIAL - 1);
		expect(h.estados[0]).toBe('estado-11');
		expect(h.estados[h.indice]).toBe('estado-60');
	});

	it('no cambia al intentar retroceder en el inicio ni avanzar en el final', () => {
		const h = crearHistorial('unico');
		expect(puedeRetroceder(h)).toBe(false);
		expect(puedeAvanzar(h)).toBe(false);
		expect(retroceder(h)).toBe(h);
		expect(avanzar(h)).toBe(h);
		expect(registrar(h, 'unico')).toBe(h);
	});

	it('lanza error claro con historial o parámetros inválidos', () => {
		expect(() => crearHistorial(undefined)).toThrow(/obligatorio/i);
		expect(() => registrar(crearHistorial('a'), 'b', 0)).toThrow(/positivo/i);
		const invalido = { estados: [], indice: 0 } as unknown as Historial<string>;
		expect(() => puedeRetroceder(invalido)).toThrow(/al menos un estado/i);
		const fueraDeRango = { estados: ['a'], indice: 3 } as Historial<string>;
		expect(() => avanzar(fueraDeRango)).toThrow(/rango/i);
	});
});
