import { get } from 'svelte/store';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('$app/environment', () => ({ browser: true }));
vi.mock('$lib/api', () => ({
	api: {
		get: vi.fn(),
		post: vi.fn()
	}
}));

import { api } from '$lib/api';
import { isAuthLoading, user } from './auth';

describe('auth', () => {
	const usuarioInicial = { id: 7, name: 'Docente', email: 'docente@ejemplo.cl' };

	beforeEach(() => {
		localStorage.clear();
		vi.clearAllMocks();
		user.loginSuccess(usuarioInicial, 'token-inicial');
		isAuthLoading.set(true);
	});

	it('conserva usuario y token cuando el servidor responde con estado 0, 500 o 429', async () => {
		for (const estado of [0, 500, 429]) {
			isAuthLoading.set(true);
			vi.mocked(api.get).mockResolvedValueOnce({
				error: 'Error temporal',
				status: estado,
				_status: estado
			});

			await user.checkAuth();

			expect(get(user)).toEqual(usuarioInicial);
			expect(localStorage.getItem('auth_token')).toBe('token-inicial');
			expect(get(isAuthLoading)).toBe(false);
		}
	});

	it('cierra la sesión y limpia el almacenamiento cuando responde 401 o 404', async () => {
		vi.mocked(api.get).mockResolvedValueOnce({
			error: 'No autorizado',
			status: 401,
			_status: 401
		});

		await user.checkAuth();

		expect(get(user)).toBeNull();
		expect(localStorage.getItem('auth_token')).toBeNull();
		expect(localStorage.getItem('user_profile')).toBeNull();
		expect(get(isAuthLoading)).toBe(false);

		user.loginSuccess(usuarioInicial, 'token-dos');
		isAuthLoading.set(true);
		vi.mocked(api.get).mockResolvedValueOnce({
			error: 'No encontrado',
			status: 404,
			_status: 404
		});

		await user.checkAuth();

		expect(get(user)).toBeNull();
		expect(localStorage.getItem('auth_token')).toBeNull();
		expect(get(isAuthLoading)).toBe(false);
	});

	it('actualiza el usuario cuando el servidor confirma la sesión', async () => {
		const usuarioFresco = { id: 7, name: 'Docente Actualizado', email: 'docente@ejemplo.cl' };
		vi.mocked(api.get).mockResolvedValueOnce({
			user: usuarioFresco,
			status: 200,
			_status: 200
		});

		await user.checkAuth();

		expect(get(user)).toEqual(usuarioFresco);
		expect(localStorage.getItem('user_profile')).toBe(JSON.stringify(usuarioFresco));
		expect(get(isAuthLoading)).toBe(false);
	});

	it('no borra el token ni la sesión si el token cambió durante la consulta', async () => {
		const nuevoUsuario = { id: 9, name: 'Nuevo Docente' };
		vi.mocked(api.get).mockImplementationOnce(async () => {
			user.loginSuccess(nuevoUsuario, 'token-nuevo');
			return { error: 'Token expirado', status: 401, _status: 401 };
		});

		await user.checkAuth();

		expect(get(user)).toEqual(nuevoUsuario);
		expect(localStorage.getItem('auth_token')).toBe('token-nuevo');
		expect(get(isAuthLoading)).toBe(false);
	});
});
