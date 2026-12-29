import { api } from '$lib/api';
import { registro } from './registro';

export interface ActividadCargada {
	elementos: unknown;
	nombre: string;
	actividadId: number | null;
}

export type ResultadoCarga = { ok: true; actividad: ActividadCargada } | { ok: false; mensaje: string };

export const ID_HOJA_EN_BLANCO = 'blanco';
export const NOMBRE_HOJA_EN_BLANCO = 'Actividad sin título';

const ESTADO_NO_ENCONTRADA = 404;
const ESTADO_SIN_SESION = 401;

function explicarFalla(estado: number, noEncontrada: string): string {
	if (estado === ESTADO_NO_ENCONTRADA) return noEncontrada;
	if (estado === ESTADO_SIN_SESION) return 'Entra a tu cuenta para abrir esta actividad.';
	return 'El servidor no respondió. Revisa tu conexión y vuelve a intentarlo.';
}

async function pedirActividad(id: string): Promise<ResultadoCarga> {
	const respuesta = await api.get(`/api/activities/${encodeURIComponent(id)}`);
	if (!respuesta.activity) {
		registro.aviso('No se cargó la actividad', { estado: respuesta.status });
		return { ok: false, mensaje: explicarFalla(respuesta.status, 'La actividad no existe o no tienes acceso a ella.') };
	}
	const { id: actividadId, name, elements } = respuesta.activity;
	return { ok: true, actividad: { elementos: elements, nombre: name, actividadId } };
}

async function pedirPlantilla(id: string): Promise<ResultadoCarga> {
	const respuesta = await api.get(`/templates/${encodeURIComponent(id)}`);
	if (!respuesta.template) {
		registro.aviso('No se cargó la plantilla', { estado: respuesta.status });
		return { ok: false, mensaje: explicarFalla(respuesta.status, 'Esta plantilla no existe.') };
	}
	const { name, base_elements } = respuesta.template;
	return { ok: true, actividad: { elementos: base_elements, nombre: name, actividadId: null } };
}

export function cargarActividad(plantillaId: string, actividadId: string | null): Promise<ResultadoCarga> {
	if (typeof plantillaId !== 'string' || !plantillaId.trim()) {
		throw new Error('El identificador de la plantilla es obligatorio.');
	}
	registro.info('Cargando actividad', { plantillaId, actividadId });
	if (actividadId) {
		return pedirActividad(actividadId);
	}
	if (plantillaId === ID_HOJA_EN_BLANCO) {
		return Promise.resolve({
			ok: true,
			actividad: { elementos: [], nombre: NOMBRE_HOJA_EN_BLANCO, actividadId: null }
		});
	}
	return pedirPlantilla(plantillaId);
}
