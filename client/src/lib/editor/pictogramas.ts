import { api } from '$lib/api';
import { CREDITO_PICTOGRAMAS } from './creditoPictogramas';
import { registro } from './registro';

export const LIMITE_BUSQUEDA_PICTOGRAMAS = 24;
export const LIMITE_CONCURRENCIA_FRASE = 4;

export interface PictogramaResultado {
	id: number;
	palabra: string;
	url: string;
}

export interface ResultadoBusquedaPictogramas {
	pictogramas: PictogramaResultado[];
	credito: string;
	error?: string;
	status?: number;
}

function esPictogramaValido(valor: unknown): valor is PictogramaResultado {
	if (!valor || typeof valor !== 'object') {
		return false;
	}
	const candidato = valor as Record<string, unknown>;
	return (
		typeof candidato.id === 'number' &&
		Number.isInteger(candidato.id) &&
		candidato.id > 0 &&
		typeof candidato.palabra === 'string' &&
		candidato.palabra.trim().length > 0 &&
		typeof candidato.url === 'string' &&
		candidato.url.trim().length > 0
	);
}

export async function buscarPictogramas(
	busqueda: string,
	limite: number = LIMITE_BUSQUEDA_PICTOGRAMAS
): Promise<ResultadoBusquedaPictogramas> {
	if (typeof busqueda !== 'string' || busqueda.trim().length === 0) {
		throw new Error('Escribe una palabra para buscar pictogramas.');
	}
	if (!Number.isInteger(limite) || limite < 1 || limite > 48) {
		throw new Error('El límite de pictogramas debe ser un entero entre 1 y 48.');
	}

	const limpia = busqueda.trim();
	const respuesta = await api.get(
		`/api/pictogramas?busqueda=${encodeURIComponent(limpia)}&limite=${limite}`
	);

	if (respuesta?.error) {
		registro.aviso('pictogramas_busqueda_error', { estado: respuesta.status ?? 0 });
		return {
			pictogramas: [],
			credito: CREDITO_PICTOGRAMAS,
			error:
				typeof respuesta.error === 'string'
					? respuesta.error
					: 'No se pudieron buscar pictogramas.',
			status: typeof respuesta.status === 'number' ? respuesta.status : 0
		};
	}

	const listaCruda: unknown[] = Array.isArray(respuesta?.pictogramas)
		? respuesta.pictogramas
		: [];
	const pictogramas: PictogramaResultado[] = listaCruda
		.filter(esPictogramaValido)
		.map((item) => ({
			id: item.id,
			palabra: item.palabra.trim(),
			url: item.url.trim()
		}));
	const credito =
		typeof respuesta?.credito === 'string' && respuesta.credito.trim().length > 0
			? respuesta.credito.trim()
			: CREDITO_PICTOGRAMAS;

	return {
		pictogramas,
		credito,
		status: typeof respuesta?.status === 'number' ? respuesta.status : 200
	};
}

export async function mapearConLimite<T, R>(
	elementos: readonly T[],
	limite: number,
	tarea: (elemento: T, indice: number) => Promise<R>
): Promise<R[]> {
	if (!Array.isArray(elementos)) {
		throw new Error('La lista de elementos a procesar debe ser un arreglo.');
	}
	if (!Number.isInteger(limite) || limite < 1) {
		throw new Error('El límite de concurrencia debe ser un entero positivo.');
	}
	if (typeof tarea !== 'function') {
		throw new Error('La tarea a ejecutar debe ser una función.');
	}
	if (elementos.length === 0) {
		return [];
	}

	const resultados = new Array<R>(elementos.length);
	let siguienteIndice = 0;

	async function trabajador(): Promise<void> {
		while (siguienteIndice < elementos.length) {
			const indiceActual = siguienteIndice;
			siguienteIndice += 1;
			resultados[indiceActual] = await tarea(elementos[indiceActual], indiceActual);
		}
	}

	const cantidadTrabajadores = Math.min(limite, elementos.length);
	await Promise.all(Array.from({ length: cantidadTrabajadores }, () => trabajador()));
	return resultados;
}
