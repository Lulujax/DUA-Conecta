import { ANCHO_HOJA } from '$lib/editor/tipos';

const EXPRESION_CODIGO_COMPARTIDO = /^[A-Za-z0-9_-]{43}$/;

export const MENSAJE_ENLACE_NO_DISPONIBLE = 'Este enlace no existe o dejó de compartirse.';

export interface ActividadBasica {
	id: number;
	template_id?: string | number | null;
}

export function esCodigoCompartidoValido(valor: unknown): valor is string {
	return typeof valor === 'string' && EXPRESION_CODIGO_COMPARTIDO.test(valor);
}

export function construirUrlCompartida(origen: string, codigo: string): string {
	if (typeof origen !== 'string' || origen.trim().length === 0) {
		throw new Error('El origen del sitio es obligatorio para construir el enlace.');
	}
	if (!esCodigoCompartidoValido(codigo)) {
		throw new Error('El código compartido no tiene un formato válido.');
	}
	return `${origen.replace(/\/+$/, '')}/compartida/${codigo}`;
}

export function rutaEditorActividad(actividad: ActividadBasica): string {
	if (!actividad || !Number.isInteger(actividad.id) || actividad.id <= 0) {
		throw new Error('La actividad necesita un identificador válido.');
	}
	const plantillaCruda = actividad.template_id;
	const plantilla =
		plantillaCruda !== null &&
		plantillaCruda !== undefined &&
		String(plantillaCruda).trim().length > 0
			? String(plantillaCruda).trim()
			: 'blanco';
	return `/editor/${encodeURIComponent(plantilla)}?activityId=${actividad.id}`;
}

export function rutaLoginConRegreso(codigo: string): string {
	if (!esCodigoCompartidoValido(codigo)) {
		throw new Error('El código compartido no tiene un formato válido.');
	}
	return `/login?volver=/compartida/${codigo}`;
}

export function calcularEscalaVistaPrevia(anchoDisponible: number): number {
	if (!Number.isFinite(anchoDisponible) || anchoDisponible <= 0) {
		return 1;
	}
	return Math.min(1, anchoDisponible / ANCHO_HOJA);
}

export function insertarActividadAlInicio<T extends { id: number }>(
	lista: readonly T[],
	nueva: T
): T[] {
	if (!Array.isArray(lista)) {
		throw new Error('La lista de actividades debe ser un arreglo.');
	}
	if (!nueva || !Number.isInteger(nueva.id) || nueva.id <= 0) {
		throw new Error('La actividad nueva necesita un identificador válido.');
	}
	return [nueva, ...lista.filter((item) => item.id !== nueva.id)];
}
