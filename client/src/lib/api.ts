import { browser } from '$app/environment';
import { PUBLIC_API_URL } from '$env/static/public';
import { registro } from '$lib/editor/registro';

const BASE_URL = (
	PUBLIC_API_URL ||
	import.meta.env.VITE_API_URL ||
	'http://localhost:3000'
).replace(/\/+$/, '');
const TOKEN_KEY = 'auth_token';

export const API_BASE_URL = BASE_URL;

type SendOptions = {
	method: string;
	path: string;
	data?: unknown;
	token?: string;
};

async function send({ method, path, data, token }: SendOptions): Promise<any> {
	if (typeof path !== 'string' || !path.trim()) {
		throw new Error('La ruta de la petición es obligatoria.');
	}

	const headers: Record<string, string> = {};

	if (data !== undefined) {
		headers['Content-Type'] = 'application/json';
	}

	const authToken = token || (browser ? localStorage.getItem(TOKEN_KEY) : null);
	if (authToken) {
		headers['Authorization'] = `Bearer ${authToken}`;
	}

	const opts: RequestInit = {
		method,
		headers,
		credentials: 'include',
		body: data !== undefined ? JSON.stringify(data) : undefined
	};

	try {
		const res = await fetch(`${BASE_URL}${path}`, opts);
		const status = res.status;
		const contentType = res.headers.get('content-type') ?? '';
		if (!contentType.includes('application/json')) {
			registro.error('api_respuesta_no_json', { estado: status });
			return { error: 'Respuesta inválida del servidor', status, _status: status };
		}

		const json = await res.json();
		if (!res.ok) {
			const respuestaError: { error: string; status: number; _status: number; code?: string } = {
				error: typeof json?.error === 'string' ? json.error : `Error HTTP ${status}`,
				status,
				_status: status
			};
			if (typeof json?.code === 'string') {
				respuestaError.code = json.code;
			}
			return respuestaError;
		}
		return { ...json, status, _status: status };
	} catch {
		registro.error('api_error_conexion', { estado: 0 });
		return { error: 'Error de conexión con el servidor', status: 0, _status: 0 };
	}
}

export const api = {
	get: (path: string) => send({ method: 'GET', path }),
	delete: (path: string) => send({ method: 'DELETE', path }),
	post: (path: string, data: unknown) => send({ method: 'POST', path, data }),
	put: (path: string, data: unknown) => send({ method: 'PUT', path, data })
};
