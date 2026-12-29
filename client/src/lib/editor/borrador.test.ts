import { describe, expect, it } from 'vitest';
import {
	PREFIJO_BORRADOR,
	borrarBorrador,
	borrarTodosLosBorradores,
	claveBorrador,
	guardarBorrador,
	leerBorrador
} from './borrador';
import type { ElementoEditor } from './tipos';

function crearAlmacenMemoria(fallarAlGuardar: boolean = false): Storage {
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
			if (fallarAlGuardar) {
				throw new Error('QuotaExceededError');
			}
			datos.set(clave, valor);
		}
	};
}

const ELEMENTO_TEXTO: ElementoEditor = {
	id: 1,
	type: 'text',
	x: 20,
	y: 30,
	width: 200,
	height: 40,
	z: 1,
	content: 'Hola clase'
};

describe('borrador', () => {
	it('genera claves distintas con prefijo para hoja en blanco, plantillas y actividades', () => {
		const blanca = claveBorrador(null, null);
		const plantilla5 = claveBorrador('5', null);
		const plantilla6 = claveBorrador('6', null);
		const actividad42 = claveBorrador('5', 42);
		const actividad43 = claveBorrador('5', 43);

		for (const clave of [blanca, plantilla5, plantilla6, actividad42, actividad43]) {
			expect(clave.startsWith(PREFIJO_BORRADOR)).toBe(true);
		}
		expect(new Set([blanca, plantilla5, plantilla6, actividad42, actividad43]).size).toBe(5);
		expect(claveBorrador(null, 42)).toBe(actividad42);
	});

	it('guarda, lee y borra un borrador válido conservando sus datos', () => {
		const almacen = crearAlmacenMemoria();
		const clave = claveBorrador('10', null);

		const resultado = guardarBorrador(
			almacen,
			clave,
			{ nombre: 'Mi actividad', elementos: [ELEMENTO_TEXTO] },
			1700000000000
		);
		expect(resultado).toBe('guardado');

		const leido = leerBorrador(almacen, clave);
		expect(leido).toEqual({
			nombre: 'Mi actividad',
			elementos: [ELEMENTO_TEXTO],
			guardadoEn: 1700000000000
		});

		borrarBorrador(almacen, clave);
		expect(leerBorrador(almacen, clave)).toBeNull();
	});

	it('devuelve sin-espacio cuando el almacén no puede guardar', () => {
		const almacenLleno = crearAlmacenMemoria(true);
		const clave = claveBorrador('5', null);

		const resultado = guardarBorrador(
			almacenLleno,
			clave,
			{ nombre: 'Sin espacio', elementos: [ELEMENTO_TEXTO] },
			1000
		);
		expect(resultado).toBe('sin-espacio');
	});

	it('devuelve null cuando el borrador no existe o está dañado', () => {
		const almacen = crearAlmacenMemoria();
		const clave = claveBorrador('5', null);

		expect(leerBorrador(almacen, clave)).toBeNull();

		almacen.setItem(clave, '{roto');
		expect(leerBorrador(almacen, clave)).toBeNull();

		almacen.setItem(clave, JSON.stringify({ nombre: 123, elementos: [], guardadoEn: 10 }));
		expect(leerBorrador(almacen, clave)).toBeNull();

		almacen.setItem(clave, JSON.stringify({ nombre: 'Ok', elementos: 'no-lista', guardadoEn: 10 }));
		expect(leerBorrador(almacen, clave)).toBeNull();

		almacen.setItem(clave, JSON.stringify({ nombre: 'Ok', elementos: [], guardadoEn: 'ayer' }));
		expect(leerBorrador(almacen, clave)).toBeNull();

		almacen.setItem(
			clave,
			JSON.stringify({ nombre: 'Ok', elementos: [{ type: 'desconocido' }], guardadoEn: 10 })
		);
		expect(leerBorrador(almacen, clave)).toBeNull();
	});

	it('borra todos los borradores por prefijo sin tocar otras claves', () => {
		const almacen = crearAlmacenMemoria();
		almacen.setItem('tema', 'oscuro');
		almacen.setItem('dua_conecta_guia_vista', '1');
		guardarBorrador(almacen, claveBorrador('1', null), { nombre: 'A', elementos: [] }, 1);
		guardarBorrador(almacen, claveBorrador('2', null), { nombre: 'B', elementos: [] }, 2);
		guardarBorrador(almacen, claveBorrador('2', 99), { nombre: 'C', elementos: [] }, 3);

		borrarTodosLosBorradores(almacen);

		expect(almacen.getItem('tema')).toBe('oscuro');
		expect(almacen.getItem('dua_conecta_guia_vista')).toBe('1');
		expect(almacen.length).toBe(2);
	});

	it('valida precondiciones y lanza errores claros', () => {
		const almacen = crearAlmacenMemoria();
		expect(() => claveBorrador('   ', null)).toThrow(/plantilla/i);
		expect(() => claveBorrador('5', Number.NaN)).toThrow(/actividad/i);
		expect(() =>
			guardarBorrador(null as unknown as Storage, 'k', { nombre: 'A', elementos: [] }, 1)
		).toThrow(/almacén/i);
		expect(() =>
			guardarBorrador(almacen, '', { nombre: 'A', elementos: [] }, 1)
		).toThrow(/clave/i);
		expect(() =>
			guardarBorrador(almacen, 'k', { nombre: 'A', elementos: [] }, Number.NaN)
		).toThrow(/tiempo/i);
	});
});
