import { describe, expect, it } from 'vitest';
import { crearNombrePdf } from './nombreArchivo';

describe('nombreArchivo', () => {
	it('conserva tildes, ñ y números, y reemplaza espacios por guion bajo', () => {
		expect(crearNombrePdf('Canción de niños 123')).toBe('DUA-Conecta_Canción_de_niños_123.pdf');
		expect(crearNombrePdf('  Matemáticas   2° año  ')).toBe('DUA-Conecta_Matemáticas_2°_año.pdf');
	});

	it('quita caracteres prohibidos en Windows, limita a 80 y usa actividad si queda vacío', () => {
		expect(crearNombrePdf('Guía:<a/b\\c|d?e*f>"')).toBe('DUA-Conecta_Guíaabcdef.pdf');
		expect(crearNombrePdf('')).toBe('DUA-Conecta_actividad.pdf');
		expect(crearNombrePdf('   <>:"/\\|?*   ')).toBe('DUA-Conecta_actividad.pdf');
		expect(crearNombrePdf('...')).toBe('DUA-Conecta_actividad.pdf');

		const largo = 'á'.repeat(120);
		expect(crearNombrePdf(largo)).toBe(`DUA-Conecta_${'á'.repeat(80)}.pdf`);
	});

	it('lanza error si el nombre no es un texto', () => {
		expect(() => crearNombrePdf(null as unknown as string)).toThrow(/texto/i);
	});
});
