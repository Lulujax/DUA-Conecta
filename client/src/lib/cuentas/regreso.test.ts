import { describe, expect, it } from 'vitest';
import { enlaceCuentaConRegreso, RUTA_PANEL, rutaDeRegreso } from './regreso';

const CODIGO_VALIDO = 'AbCdEfGhIjKlMnOpQrStUvWxYz0123456789_-AbCdE';

describe('rutaDeRegreso', () => {
	it('acepta /compartida/ seguido de exactamente 43 caracteres válidos', () => {
		const ruta = `/compartida/${CODIGO_VALIDO}`;
		expect(rutaDeRegreso(ruta)).toBe(ruta);
	});

	it('devuelve /dashboard cuando el valor falta o no es texto', () => {
		expect(rutaDeRegreso(null)).toBe(RUTA_PANEL);
		expect(rutaDeRegreso(undefined)).toBe(RUTA_PANEL);
		expect(rutaDeRegreso('')).toBe(RUTA_PANEL);
		expect(rutaDeRegreso(123)).toBe(RUTA_PANEL);
	});

	it('rechaza códigos con longitud distinta de 43 o caracteres inválidos', () => {
		expect(rutaDeRegreso(`/compartida/${CODIGO_VALIDO.slice(0, 42)}`)).toBe(RUTA_PANEL);
		expect(rutaDeRegreso(`/compartida/${CODIGO_VALIDO}a`)).toBe(RUTA_PANEL);
		expect(rutaDeRegreso(`/compartida/${CODIGO_VALIDO.slice(0, 42)}!`)).toBe(RUTA_PANEL);
		expect(rutaDeRegreso(`/compartida/${CODIGO_VALIDO.slice(0, 42)} `)).toBe(RUTA_PANEL);
	});

	it('rechaza rutas externas, otras rutas internas, consultas y fragmentos', () => {
		expect(rutaDeRegreso('https://ejemplo.com')).toBe(RUTA_PANEL);
		expect(rutaDeRegreso(`//ejemplo.com/compartida/${CODIGO_VALIDO}`)).toBe(RUTA_PANEL);
		expect(rutaDeRegreso('/dashboard/actividades')).toBe(RUTA_PANEL);
		expect(rutaDeRegreso(`/compartida/${CODIGO_VALIDO}?extra=1`)).toBe(RUTA_PANEL);
		expect(rutaDeRegreso(`/compartida/${CODIGO_VALIDO}#seccion`)).toBe(RUTA_PANEL);
		expect(rutaDeRegreso(`/compartida/${CODIGO_VALIDO}/copia`)).toBe(RUTA_PANEL);
		expect(rutaDeRegreso(` /compartida/${CODIGO_VALIDO}`)).toBe(RUTA_PANEL);
		expect(rutaDeRegreso(`/compartida/${CODIGO_VALIDO}\n`)).toBe(RUTA_PANEL);
	});
});

describe('enlaceCuentaConRegreso', () => {
	it('conserva volver cuando la ruta es segura', () => {
		const ruta = `/compartida/${CODIGO_VALIDO}`;
		expect(enlaceCuentaConRegreso('/register', ruta)).toBe(`/register?volver=${ruta}`);
		expect(enlaceCuentaConRegreso('/login', ruta)).toBe(`/login?volver=${ruta}`);
	});

	it('omite volver cuando la ruta falta o no es segura', () => {
		expect(enlaceCuentaConRegreso('/register', null)).toBe('/register');
		expect(enlaceCuentaConRegreso('/login', 'https://malicioso.test')).toBe('/login');
	});

	it('rechaza rutas base distintas de login o register', () => {
		expect(() => enlaceCuentaConRegreso('/dashboard' as '/login', null)).toThrow('ruta base');
	});
});
