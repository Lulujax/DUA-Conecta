import { registro } from '$lib/editor/registro';

export interface RespuestaIdsFavoritas {
	ids?: unknown;
	error?: string;
	status?: number;
}

export interface RespuestaAccionFavorita {
	ok?: boolean;
	error?: string;
	status?: number;
}

export interface ClienteFavoritas {
	cargarIds: () => Promise<RespuestaIdsFavoritas>;
	agregar: (plantillaId: number) => Promise<RespuestaAccionFavorita>;
	quitar: (plantillaId: number) => Promise<RespuestaAccionFavorita>;
}

export interface ResultadoAlternarFavorita {
	ok: boolean;
	esFavorita: boolean;
	ocupada?: boolean;
	error?: string;
}

const MENSAJE_FALLO_CAMBIO = 'No se pudo actualizar tus plantillas favoritas.';

function normalizarPlantillaId(valor: number | string): number {
	const numero = typeof valor === 'number' ? valor : Number(valor);
	if (!Number.isInteger(numero) || numero <= 0) {
		throw new Error('El identificador de la plantilla debe ser un número entero positivo.');
	}
	return numero;
}

function extraerIdsValidos(crudo: unknown): number[] {
	if (!Array.isArray(crudo)) {
		return [];
	}
	const unicos = new Set<number>();
	for (const elemento of crudo) {
		const numero = typeof elemento === 'number' ? elemento : Number(elemento);
		if (Number.isInteger(numero) && numero > 0) {
			unicos.add(numero);
		}
	}
	return [...unicos];
}

export function crearEstadoFavoritas(cliente: ClienteFavoritas) {
	if (
		!cliente ||
		typeof cliente.cargarIds !== 'function' ||
		typeof cliente.agregar !== 'function' ||
		typeof cliente.quitar !== 'function'
	) {
		throw new Error('El estado de favoritas necesita las funciones para leer y guardar cambios.');
	}

	let ids = $state<number[]>([]);
	let cargando = $state(false);
	let enCurso = $state<number[]>([]);

	function esFavorita(idCrudo: number | string): boolean {
		const id = normalizarPlantillaId(idCrudo);
		return ids.includes(id);
	}

	function estaEnCurso(idCrudo: number | string): boolean {
		const id = normalizarPlantillaId(idCrudo);
		return enCurso.includes(id);
	}

	async function cargar(): Promise<boolean> {
		cargando = true;
		try {
			const respuesta = await cliente.cargarIds();
			if (respuesta.error) {
				registro.aviso('favoritas_carga_rechazada', { estado: respuesta.status ?? 0 });
				return false;
			}
			ids = extraerIdsValidos(respuesta.ids);
			return true;
		} catch (causa) {
			registro.error('favoritas_carga_fallo', {
				tipo: causa instanceof Error ? causa.name : 'desconocido'
			});
			return false;
		} finally {
			cargando = false;
		}
	}

	async function alternar(idCrudo: number | string): Promise<ResultadoAlternarFavorita> {
		const id = normalizarPlantillaId(idCrudo);
		const eraFavorita = ids.includes(id);

		if (enCurso.includes(id)) {
			return { ok: false, esFavorita: eraFavorita, ocupada: true };
		}

		ids = eraFavorita ? ids.filter((actual) => actual !== id) : [...ids, id];
		enCurso = [...enCurso, id];

		try {
			const respuesta = eraFavorita ? await cliente.quitar(id) : await cliente.agregar(id);
			if (respuesta.error) {
				ids = eraFavorita
					? ids.includes(id)
						? ids
						: [...ids, id]
					: ids.filter((actual) => actual !== id);
				registro.aviso('favoritas_cambio_rechazado', {
					plantillaId: id,
					estado: respuesta.status ?? 0
				});
				return {
					ok: false,
					esFavorita: eraFavorita,
					error: respuesta.error || MENSAJE_FALLO_CAMBIO
				};
			}
			registro.info('favoritas_actualizada', {
				plantillaId: id,
				favorita: !eraFavorita,
				estado: respuesta.status ?? 200
			});
			return { ok: true, esFavorita: !eraFavorita };
		} catch (causa) {
			ids = eraFavorita
				? ids.includes(id)
					? ids
					: [...ids, id]
				: ids.filter((actual) => actual !== id);
			registro.error('favoritas_cambio_fallo', {
				plantillaId: id,
				tipo: causa instanceof Error ? causa.name : 'desconocido'
			});
			return {
				ok: false,
				esFavorita: eraFavorita,
				error: MENSAJE_FALLO_CAMBIO
			};
		} finally {
			enCurso = enCurso.filter((actual) => actual !== id);
		}
	}

	return {
		get ids() {
			return ids;
		},
		get cargando() {
			return cargando;
		},
		esFavorita,
		estaEnCurso,
		cargar,
		alternar
	};
}
