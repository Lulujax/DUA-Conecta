import { describe, expect, it } from 'vitest';
import {
	calcularEscalaVistaPrevia,
	construirUrlCompartida,
	esCodigoCompartidoValido,
	insertarActividadAlInicio,
	rutaEditorActividad,
	rutaLoginConRegreso
} from './enlaces';

const CODIGO_VALIDO = 'AbCdEfGhIjKlMnOpQrStUvWxYz0123456789_-AbCdE';

describe('esCodigoCompartidoValido', () => {
	it('valida códigos de 43 caracteres en base64url', () => {
		expect(esCodigoCompartidoValido(CODIGO_VALIDO)).toBe(true);
		expect(esCodigoCompartidoValido('corto')).toBe(false);
		expect(esCodigoCompartidoValido(null)).toBe(false);
	});
});

describe('construirUrlCompartida', () => {
	it('arma la dirección completa limpiando barras sobrantes', () => {
		expect(construirUrlCompartida('https://dua-conecta.app/', CODIGO_VALIDO)).toBe(
			`https://dua-conecta.app/compartida/${CODIGO_VALIDO}`
		);
	});

	it('falla si el origen o el código no son válidos', () => {
		expect(() => construirUrlCompartida('', CODIGO_VALIDO)).toThrow('origen');
		expect(() => construirUrlCompartida('https://dua-conecta.app', 'invalido')).toThrow('código');
	});
});

describe('rutaEditorActividad', () => {
	it('usa la plantilla de la actividad o blanco cuando no tiene', () => {
		expect(rutaEditorActividad({ id: 14, template_id: '7' })).toBe('/editor/7?activityId=14');
		expect(rutaEditorActividad({ id: 15, template_id: 9 })).toBe('/editor/9?activityId=15');
		expect(rutaEditorActividad({ id: 16, template_id: null })).toBe('/editor/blanco?activityId=16');
		expect(rutaEditorActividad({ id: 17, template_id: '   ' })).toBe('/editor/blanco?activityId=17');
		expect(rutaEditorActividad({ id: 18 })).toBe('/editor/blanco?activityId=18');
	});

	it('rechaza identificadores inválidos', () => {
		expect(() => rutaEditorActividad({ id: 0, template_id: '1' })).toThrow('identificador');
	});
});

describe('rutaLoginConRegreso', () => {
	it('construye la ruta a login con el enlace compartido', () => {
		expect(rutaLoginConRegreso(CODIGO_VALIDO)).toBe(`/login?volver=/compartida/${CODIGO_VALIDO}`);
	});

	it('rechaza códigos inválidos', () => {
		expect(() => rutaLoginConRegreso('invalido')).toThrow('código');
	});
});

describe('calcularEscalaVistaPrevia', () => {
	it('escala proporcionalmente al ancho disponible sin superar 1', () => {
		expect(calcularEscalaVistaPrevia(350)).toBe(0.5);
		expect(calcularEscalaVistaPrevia(700)).toBe(1);
		expect(calcularEscalaVistaPrevia(1200)).toBe(1);
		expect(calcularEscalaVistaPrevia(0)).toBe(1);
		expect(calcularEscalaVistaPrevia(-20)).toBe(1);
	});
});

describe('insertarActividadAlInicio', () => {
	it('coloca la copia de primera sin duplicar identificadores', () => {
		const originales = [
			{ id: 2, name: 'Segunda' },
			{ id: 1, name: 'Primera' }
		];
		const resultado = insertarActividadAlInicio(originales, { id: 3, name: 'Copia de Segunda' });
		expect(resultado.map((item) => item.id)).toEqual([3, 2, 1]);

		const sinDuplicado = insertarActividadAlInicio(resultado, { id: 2, name: 'Actualizada' });
		expect(sinDuplicado.map((item) => item.id)).toEqual([2, 3, 1]);
	});

	it('valida las precondiciones', () => {
		expect(() => insertarActividadAlInicio(null as never, { id: 1 })).toThrow('arreglo');
		expect(() => insertarActividadAlInicio([], { id: 0 })).toThrow('identificador');
	});
});
