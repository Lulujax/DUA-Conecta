import { describe, expect, it } from 'vitest';
import {
	MARGEN_MENU,
	opcionesMenu,
	posicionMenu,
	type ContextoMenu,
	type DatosPosicionMenu
} from './opcionesMenu';

describe('opcionesMenu', () => {
	it('muestra las opciones de un elemento desbloqueado sin agrupar ni desagrupar cuando hay uno solo', () => {
		const opciones = opcionesMenu({
			seleccionados: 1,
			bloqueado: false,
			agrupado: false,
			hayCopiado: true,
			sobreElemento: true
		});

		expect(opciones.map((opcion) => opcion.accion)).toEqual([
			'copiar',
			'cortar',
			'duplicar',
			'frente',
			'fondo',
			'bloquear',
			'borrar'
		]);
		expect(opciones.find((opcion) => opcion.accion === 'copiar')?.atajo).toBe('Ctrl+C');
		expect(opciones.find((opcion) => opcion.accion === 'frente')?.atajo).toBeNull();
		expect(opciones.find((opcion) => opcion.accion === 'borrar')?.atajo).toBe('Supr');
	});

	it('incluye agrupar con varios elementos y desagrupar cuando están agrupados', () => {
		const varios = opcionesMenu({
			seleccionados: 3,
			bloqueado: false,
			agrupado: false,
			hayCopiado: false,
			sobreElemento: true
		});
		expect(varios.find((opcion) => opcion.accion === 'agrupar')).toEqual({
			accion: 'agrupar',
			texto: 'Agrupar',
			atajo: 'Ctrl+G'
		});
		expect(varios.some((opcion) => opcion.accion === 'desagrupar')).toBe(false);

		const agrupados = opcionesMenu({
			seleccionados: 2,
			bloqueado: false,
			agrupado: true,
			hayCopiado: false,
			sobreElemento: true
		});
		expect(agrupados.find((opcion) => opcion.accion === 'desagrupar')).toEqual({
			accion: 'desagrupar',
			texto: 'Desagrupar',
			atajo: 'Ctrl+Shift+G'
		});
		expect(agrupados.some((opcion) => opcion.accion === 'agrupar')).toBe(false);
	});

	it('en elemento bloqueado solo ofrece copiar y desbloquear', () => {
		const bloqueado = opcionesMenu({
			seleccionados: 2,
			bloqueado: true,
			agrupado: true,
			hayCopiado: true,
			sobreElemento: true
		});

		expect(bloqueado).toEqual([
			{ accion: 'copiar', texto: 'Copiar', atajo: 'Ctrl+C' },
			{ accion: 'desbloquear', texto: 'Desbloquear', atajo: null }
		]);
	});

	it('en espacio vacío muestra pegar solo si hay copiado y siempre seleccionar todo', () => {
		const sinCopiado = opcionesMenu({
			seleccionados: 0,
			bloqueado: false,
			agrupado: false,
			hayCopiado: false,
			sobreElemento: false
		});
		expect(sinCopiado).toEqual([
			{ accion: 'seleccionar-todo', texto: 'Seleccionar todo', atajo: 'Ctrl+A' }
		]);

		const conCopiado = opcionesMenu({
			seleccionados: 0,
			bloqueado: false,
			agrupado: false,
			hayCopiado: true,
			sobreElemento: false
		});
		expect(conCopiado).toEqual([
			{ accion: 'pegar', texto: 'Pegar', atajo: 'Ctrl+V' },
			{ accion: 'seleccionar-todo', texto: 'Seleccionar todo', atajo: 'Ctrl+A' }
		]);
	});

	it('mantiene el menú dentro de la pantalla con margen 8 en las cuatro esquinas', () => {
		const pantalla = { ancho: 200, alto: 240, anchoPantalla: 1000, altoPantalla: 700 };

		expect(posicionMenu({ ...pantalla, x: 300, y: 200 })).toEqual({ x: 300, y: 200 });
		expect(posicionMenu({ ...pantalla, x: 0, y: 0 })).toEqual({ x: MARGEN_MENU, y: MARGEN_MENU });
		expect(posicionMenu({ ...pantalla, x: -50, y: -20 })).toEqual({
			x: MARGEN_MENU,
			y: MARGEN_MENU
		});
		expect(posicionMenu({ ...pantalla, x: 950, y: 650 })).toEqual({
			x: 1000 - 200 - MARGEN_MENU,
			y: 700 - 240 - MARGEN_MENU
		});
		expect(posicionMenu({ x: 50, y: 50, ancho: 260, alto: 300, anchoPantalla: 220, altoPantalla: 250 })).toEqual({
			x: MARGEN_MENU,
			y: MARGEN_MENU
		});
	});

	it('valida precondiciones y lanza errores claros', () => {
		expect(() =>
			opcionesMenu({
				seleccionados: -1,
				bloqueado: false,
				agrupado: false,
				hayCopiado: false,
				sobreElemento: true
			})
		).toThrow(/seleccionados/i);
		expect(() => opcionesMenu(null as unknown as ContextoMenu)).toThrow(/contexto/i);
		expect(() =>
			posicionMenu({
				x: 10,
				y: 10,
				ancho: -1,
				alto: 100,
				anchoPantalla: 500,
				altoPantalla: 500
			})
		).toThrow(/negativas/i);
		expect(() =>
			posicionMenu({
				x: 10,
				y: 10,
				ancho: 100,
				alto: 100,
				anchoPantalla: 0,
				altoPantalla: 500
			})
		).toThrow(/positivas/i);
		expect(() => posicionMenu(null as unknown as DatosPosicionMenu)).toThrow(/posición/i);
	});
});
