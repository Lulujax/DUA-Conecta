import { browser } from '$app/environment';
import { api } from '$lib/api';
import { borrarTodosLosBorradores } from '$lib/editor/borrador';
import { registro } from '$lib/editor/registro';
import { writable } from 'svelte/store';

export interface User {
	name: string;
	email?: string;
	id?: number;
	token?: string;
	hasPassword?: boolean;
}

export const isAuthLoading = writable(true);
const PROFILE_KEY = 'user_profile';
const TOKEN_KEY = 'auth_token';

function extraerEstadoRespuesta(res: unknown): number {
	if (!res || typeof res !== 'object') {
		return 0;
	}
	const registroRespuesta = res as { status?: unknown; _status?: unknown };
	if (typeof registroRespuesta.status === 'number') {
		return registroRespuesta.status;
	}
	if (typeof registroRespuesta._status === 'number') {
		return registroRespuesta._status;
	}
	return 0;
}

function createAuthStore() {
	let initialUser: User | null = null;
	if (browser) {
		try {
			const stored = localStorage.getItem(PROFILE_KEY);
			if (stored) initialUser = JSON.parse(stored) as User;
		} catch {
			registro.aviso('auth_almacenamiento_invalido', { estado: 'error_lectura' });
		}
	}

	if (initialUser) {
		isAuthLoading.set(false);
	}

	const { subscribe, set } = writable<User | null>(initialUser);

	return {
		subscribe,
		set,

		checkAuth: async () => {
			if (!browser) return;

			const tokenAlIniciar = localStorage.getItem(TOKEN_KEY);

			try {
				const res = await api.get('/auth/me');
				const tokenActual = localStorage.getItem(TOKEN_KEY);

				if (tokenActual !== tokenAlIniciar) {
					return;
				}

				if (res && res.user) {
					set(res.user);
					localStorage.setItem(PROFILE_KEY, JSON.stringify(res.user));
					return;
				}

				const estado = extraerEstadoRespuesta(res);
				if (estado === 401 || estado === 404) {
					set(null);
					localStorage.removeItem(PROFILE_KEY);
					localStorage.removeItem(TOKEN_KEY);
					registro.info('auth_sesion_cerrada', { estado });
				} else {
					registro.aviso('auth_error_temporal', { estado });
				}
			} catch {
				registro.aviso('auth_error_red', { estado: 0 });
			} finally {
				isAuthLoading.set(false);
			}
		},

		loginSuccess: (userData: User, token?: string) => {
			set(userData);
			if (browser) {
				localStorage.setItem(PROFILE_KEY, JSON.stringify(userData));
				if (token) {
					localStorage.setItem(TOKEN_KEY, token);
				}
			}
			isAuthLoading.set(false);
		},

		logout: async (redirectTo: string = '/login') => {
			try {
				await api.post('/auth/logout', {});
			} catch {
				registro.aviso('auth_salida_error_red', { estado: 0 });
			}

			set(null);
			if (browser) {
				localStorage.removeItem(PROFILE_KEY);
				localStorage.removeItem(TOKEN_KEY);
				borrarTodosLosBorradores(localStorage);
				window.location.href = redirectTo;
			}
		}
	};
}

export const user = createAuthStore();
