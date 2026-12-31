import { describe, expect, it, vi } from 'vitest';

vi.mock('$app/environment', () => ({ browser: true }));

import { anchoBotonGoogle } from './google';

describe('botón de Google', () => {
	it('respeta el ancho disponible dentro de los límites que permite Google', () => {
		expect(anchoBotonGoogle(320)).toBe(320);
		expect(anchoBotonGoogle(900)).toBe(400);
		expect(anchoBotonGoogle(120)).toBe(200);
		expect(anchoBotonGoogle(0)).toBe(300);
		expect(anchoBotonGoogle(Number.NaN)).toBe(300);
	});
});
