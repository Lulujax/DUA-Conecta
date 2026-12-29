import { describe, expect, it, vi } from 'vitest';
import { crearEstadoFavoritas, type ClienteFavoritas } from './favoritas.svelte';

function crearClienteMock(sobreescribir: Partial<ClienteFavoritas> = {}): ClienteFavoritas {
	return {
		cargarIds: vi.fn().mockResolvedValue({ ids: [2, 5] }),
		agregar: vi.fn().mockResolvedValue({ ok: true }),
		quitar: vi.fn().mockResolvedValue({ ok: true }),
		...sobreescribir
	};
}

describe('crearEstadoFavoritas', () => {
	it('valida que el cliente traiga sus funciones', () => {
		expect(() => crearEstadoFavoritas(null as never)).toThrow('funciones');
	});

	it('carga los identificadores válidos del servidor', async () => {
		const cliente = crearClienteMock({
			cargarIds: vi.fn().mockResolvedValue({ ids: [3, '7', -1, 3, 'no'] })
		});
		const favoritas = crearEstadoFavoritas(cliente);

		const cargadas = await favoritas.cargar();
		expect(cargadas).toBe(true);
		expect(favoritas.ids).toEqual([3, 7]);
		expect(favoritas.esFavorita(3)).toBe(true);
		expect(favoritas.esFavorita('7')).toBe(true);
		expect(favoritas.esFavorita(9)).toBe(false);
	});

	it('cambia inmediatamente al marcar y conserva el estado si el servidor acepta', async () => {
		let resolverAgregar: (valor: { ok: true }) => void = () => undefined;
		const cliente = crearClienteMock({
			agregar: vi.fn().mockReturnValue(new Promise((resolver) => (resolverAgregar = resolver)))
		});
		const favoritas = crearEstadoFavoritas(cliente);
		await favoritas.cargar();

		const promesa = favoritas.alternar(10);
		expect(favoritas.esFavorita(10)).toBe(true);
		expect(favoritas.estaEnCurso(10)).toBe(true);

		const duplicada = await favoritas.alternar(10);
		expect(duplicada.ocupada).toBe(true);

		resolverAgregar({ ok: true });
		const resultado = await promesa;
		expect(resultado).toEqual({ ok: true, esFavorita: true });
		expect(favoritas.esFavorita(10)).toBe(true);
		expect(favoritas.estaEnCurso(10)).toBe(false);
		expect(cliente.agregar).toHaveBeenCalledWith(10);
	});

	it('revierte el cambio si falla al guardar o al quitar', async () => {
		const cliente = crearClienteMock({
			agregar: vi.fn().mockResolvedValue({ error: 'Sin conexión', status: 0 }),
			quitar: vi.fn().mockRejectedValue(new Error('red'))
		});
		const favoritas = crearEstadoFavoritas(cliente);
		await favoritas.cargar();

		const falloAgregar = await favoritas.alternar(8);
		expect(falloAgregar).toEqual({ ok: false, esFavorita: false, error: 'Sin conexión' });
		expect(favoritas.esFavorita(8)).toBe(false);

		const falloQuitar = await favoritas.alternar(2);
		expect(falloQuitar.ok).toBe(false);
		expect(falloQuitar.esFavorita).toBe(true);
		expect(favoritas.esFavorita(2)).toBe(true);
	});

	it('rechaza identificadores inválidos', () => {
		const favoritas = crearEstadoFavoritas(crearClienteMock());
		expect(() => favoritas.esFavorita(0)).toThrow('entero positivo');
	});
});
