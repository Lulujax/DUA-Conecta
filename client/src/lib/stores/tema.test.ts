import { describe, expect, it } from 'vitest';
import { elegirTema, esTema, temaContrario } from './tema';

describe('tema', () => {
	it('respeta el tema guardado aunque el equipo prefiera otro', () => {
		expect(elegirTema('light', true)).toBe('light');
		expect(elegirTema('dark', false)).toBe('dark');
	});

	it('sin tema guardado usa el del equipo', () => {
		expect(elegirTema(null, true)).toBe('dark');
		expect(elegirTema(null, false)).toBe('light');
	});

	it('ignora un valor guardado que no es válido', () => {
		expect(esTema('morado')).toBe(false);
		expect(elegirTema('morado', false)).toBe('light');
	});

	it('alterna entre claro y oscuro', () => {
		expect(temaContrario('light')).toBe('dark');
		expect(temaContrario('dark')).toBe('light');
	});
});
