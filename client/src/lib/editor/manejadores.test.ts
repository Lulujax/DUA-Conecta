import { describe, expect, it } from 'vitest';
import { aumentoManejador, cabeManejadorLateral, cabenTodasLasEsquinas } from './manejadores';

describe('aumentoManejador', () => {
	it('compensa la hoja alejada para que el punto mida siempre lo mismo en pantalla', () => {
		expect(aumentoManejador(0.5)).toBe(2);
		expect(aumentoManejador(0.8) * 0.8).toBeCloseTo(1);
	});

	it('no achica los puntos con la hoja acercada ni los agranda sin límite', () => {
		expect(aumentoManejador(1)).toBe(1);
		expect(aumentoManejador(3)).toBe(1);
		expect(aumentoManejador(0.1)).toBe(4);
	});

	it('rechaza acercamientos inválidos', () => {
		expect(() => aumentoManejador(0)).toThrow('positivo');
		expect(() => aumentoManejador(Number.NaN)).toThrow('positivo');
	});
});

describe('cabenTodasLasEsquinas', () => {
	it('deja las cuatro esquinas solo si no tapan el elemento', () => {
		expect(cabenTodasLasEsquinas(300, 300, 0.5)).toBe(true);
		expect(cabenTodasLasEsquinas(600, 30, 0.5)).toBe(false);
	});

	it('acepta la medida justa y el cero', () => {
		expect(cabenTodasLasEsquinas(88, 88, 0.5)).toBe(true);
		expect(cabenTodasLasEsquinas(0, 88, 0.5)).toBe(false);
	});

	it('rechaza medidas inválidas', () => {
		expect(() => cabenTodasLasEsquinas(-1, 10, 1)).toThrow('negativa');
		expect(() => cabenTodasLasEsquinas(10, 10, 0)).toThrow('positivo');
	});
});

describe('cabeManejadorLateral', () => {
	it('muestra el punto del lado solo si no choca con los de las esquinas', () => {
		expect(cabeManejadorLateral(200, 0.5)).toBe(true);
		expect(cabeManejadorLateral(40, 0.5)).toBe(false);
	});

	it('acepta la medida justa y el cero', () => {
		expect(cabeManejadorLateral(128, 0.5)).toBe(true);
		expect(cabeManejadorLateral(0, 1)).toBe(false);
	});

	it('rechaza medidas y acercamientos inválidos', () => {
		expect(() => cabeManejadorLateral(-1, 1)).toThrow('negativa');
		expect(() => cabeManejadorLateral(10, 0)).toThrow('positivo');
	});
});
