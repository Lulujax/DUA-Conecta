import { describe, expect, it } from 'vitest';
import { pesaDemasiado } from './limiteHoja';

describe('peso de la hoja', () => {
	it('acepta hojas ligeras y rechaza las que pasan el máximo', () => {
		expect(pesaDemasiado({ elements: [] })).toBe(false);
		expect(pesaDemasiado('a'.repeat(8), 10)).toBe(false);
		expect(pesaDemasiado('a'.repeat(9), 10)).toBe(true);
		expect(pesaDemasiado('ñ'.repeat(5), 10)).toBe(true);
		expect(() => pesaDemasiado({}, 0)).toThrow();
	});
});
