import { beforeEach, describe, expect, it, vi } from 'vitest';

const get = vi.hoisted(() => vi.fn());
vi.mock('$lib/api', () => ({ api: { get } }));

import { cargarActividad } from './cargarActividad';

describe('cargarActividad', () => {
	beforeEach(() => get.mockReset());

	it('abre una plantilla con su nombre y sin actividad', async () => {
		get.mockResolvedValue({ status: 200, template: { name: 'Bingo', base_elements: [{ id: 1 }] } });
		const resultado = await cargarActividad('5', null);
		expect(get).toHaveBeenCalledWith('/templates/5');
		expect(resultado).toEqual({ ok: true, actividad: { elementos: [{ id: 1 }], nombre: 'Bingo', actividadId: null } });
	});

	it('abre una actividad guardada aunque esté vacía', async () => {
		get.mockResolvedValue({ status: 200, activity: { id: 7, name: 'Mía', elements: [] } });
		const resultado = await cargarActividad('5', '7');
		expect(get).toHaveBeenCalledExactlyOnceWith('/api/activities/7');
		expect(resultado).toEqual({ ok: true, actividad: { elementos: [], nombre: 'Mía', actividadId: 7 } });
	});

	it('si falla el servidor no abre la plantilla en lugar de la actividad', async () => {
		get.mockResolvedValue({ error: 'x', status: 500 });
		const resultado = await cargarActividad('5', '7');
		expect(resultado.ok).toBe(false);
		expect(get).toHaveBeenCalledTimes(1);
	});

	it('distingue no encontrada de falta de sesión', async () => {
		get.mockResolvedValueOnce({ error: 'x', status: 404 }).mockResolvedValueOnce({ error: 'x', status: 401 });
		const noExiste = await cargarActividad('5', '7');
		const sinSesion = await cargarActividad('5', '7');
		expect(noExiste).toMatchObject({ mensaje: 'La actividad no existe o no tienes acceso a ella.' });
		expect(sinSesion).toMatchObject({ mensaje: 'Entra a tu cuenta para abrir esta actividad.' });
	});
});
