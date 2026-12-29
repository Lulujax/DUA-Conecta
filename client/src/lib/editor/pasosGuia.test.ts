import { describe, expect, it } from 'vitest';
import { CLAVE_GUIA_VISTA, PASOS_GUIA, guiaVista, marcarGuiaVista } from './pasosGuia';

function crearAlmacenMemoria(): Storage {
	const datos = new Map<string, string>();
	return {
		get length() {
			return datos.size;
		},
		clear() {
			datos.clear();
		},
		getItem(clave: string) {
			return datos.has(clave) ? (datos.get(clave) as string) : null;
		},
		key(indice: number) {
			return Array.from(datos.keys())[indice] ?? null;
		},
		removeItem(clave: string) {
			datos.delete(clave);
		},
		setItem(clave: string, valor: string) {
			datos.set(clave, valor);
		}
	};
}

function crearAlmacenQueFalla(): Storage {
	const fallar = () => {
		throw new Error('Almacén bloqueado');
	};
	return {
		length: 0,
		clear: fallar,
		getItem: fallar,
		key: fallar,
		removeItem: fallar,
		setItem: fallar
	};
}

describe('pasosGuia', () => {
	it('define 4 pasos cortos con título, texto y objetivos únicos para data-guia', () => {
		expect(PASOS_GUIA).toHaveLength(4);
		const objetivos = new Set<string>();
		for (const paso of PASOS_GUIA) {
			expect(paso.titulo.trim().length).toBeGreaterThan(0);
			expect(paso.texto.trim().length).toBeGreaterThan(0);
			expect(paso.objetivo.trim().length).toBeGreaterThan(0);
			objetivos.add(paso.objetivo);
		}
		expect(objetivos.size).toBe(4);
	});

	it('registra y consulta si la guía ya fue vista en el almacén', () => {
		const almacen = crearAlmacenMemoria();
		expect(guiaVista(almacen)).toBe(false);

		marcarGuiaVista(almacen);
		expect(guiaVista(almacen)).toBe(true);
		expect(almacen.getItem(CLAVE_GUIA_VISTA)).toBe('1');
	});

	it('tolera que el almacén falle o no exista sin lanzar errores', () => {
		const almacenRoto = crearAlmacenQueFalla();

		expect(guiaVista(almacenRoto)).toBe(false);
		expect(() => marcarGuiaVista(almacenRoto)).not.toThrow();
		expect(guiaVista(null)).toBe(false);
		expect(guiaVista(undefined)).toBe(false);
		expect(() => marcarGuiaVista(null)).not.toThrow();
		expect(() => marcarGuiaVista(undefined)).not.toThrow();
	});
});
