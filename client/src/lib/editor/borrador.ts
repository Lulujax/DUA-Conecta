import { normalizarElementos } from './normalizar';
import type { ElementoEditor } from './tipos';

export const PREFIJO_BORRADOR = 'dua_conecta_borrador:';

export interface DatosBorrador {
	nombre: string;
	elementos: readonly ElementoEditor[];
}

export interface Borrador {
	nombre: string;
	elementos: ElementoEditor[];
	guardadoEn: number;
}

export type ResultadoGuardadoBorrador = 'guardado' | 'sin-espacio';

function esObjeto(valor: unknown): valor is Record<string, unknown> {
	return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

function validarAlmacen(almacen: Storage): void {
	if (
		!almacen ||
		typeof almacen.getItem !== 'function' ||
		typeof almacen.setItem !== 'function' ||
		typeof almacen.removeItem !== 'function' ||
		typeof almacen.key !== 'function' ||
		typeof almacen.length !== 'number'
	) {
		throw new Error('El almacén del navegador no es válido.');
	}
}

function validarClave(clave: string): void {
	if (typeof clave !== 'string' || !clave.trim()) {
		throw new Error('La clave del borrador es obligatoria.');
	}
}

function normalizarIdentificador(valor: string | number, etiqueta: string): string {
	if (typeof valor === 'number') {
		if (!Number.isFinite(valor)) {
			throw new Error(`El identificador de ${etiqueta} debe ser un número válido.`);
		}
		return String(valor);
	}
	if (typeof valor === 'string' && valor.trim().length > 0) {
		return valor.trim();
	}
	throw new Error(`El identificador de ${etiqueta} no es válido.`);
}

export function claveBorrador(
	plantillaId: string | number | null | undefined,
	actividadId: number | string | null = null
): string {
	const plantilla =
		plantillaId === null || plantillaId === undefined
			? null
			: normalizarIdentificador(plantillaId, 'la plantilla');

	if (actividadId !== null && actividadId !== undefined) {
		const actividad = normalizarIdentificador(actividadId, 'la actividad');
		return `${PREFIJO_BORRADOR}actividad:${actividad}`;
	}

	if (plantilla === null) {
		return `${PREFIJO_BORRADOR}hoja-en-blanco`;
	}

	return `${PREFIJO_BORRADOR}plantilla:${plantilla}`;
}

export function guardarBorrador(
	almacen: Storage,
	clave: string,
	datos: DatosBorrador,
	ahora: number = Date.now()
): ResultadoGuardadoBorrador {
	validarAlmacen(almacen);
	validarClave(clave);
	if (!esObjeto(datos) || typeof datos.nombre !== 'string' || !Array.isArray(datos.elementos)) {
		throw new Error('Los datos del borrador deben incluir nombre y lista de elementos.');
	}
	if (typeof ahora !== 'number' || !Number.isFinite(ahora)) {
		throw new Error('La marca de tiempo del borrador debe ser un número finito.');
	}

	const borrador: Borrador = {
		nombre: datos.nombre,
		elementos: [...datos.elementos],
		guardadoEn: ahora
	};

	try {
		almacen.setItem(clave, JSON.stringify(borrador));
		return 'guardado';
	} catch {
		return 'sin-espacio';
	}
}

export function leerBorrador(almacen: Storage, clave: string): Borrador | null {
	validarAlmacen(almacen);
	validarClave(clave);

	let crudo: string | null;
	try {
		crudo = almacen.getItem(clave);
	} catch {
		return null;
	}

	if (typeof crudo !== 'string') {
		return null;
	}

	let analizado: unknown;
	try {
		analizado = JSON.parse(crudo);
	} catch {
		return null;
	}

	if (
		!esObjeto(analizado) ||
		typeof analizado.nombre !== 'string' ||
		!Array.isArray(analizado.elementos) ||
		typeof analizado.guardadoEn !== 'number' ||
		!Number.isFinite(analizado.guardadoEn)
	) {
		return null;
	}

	const elementos = normalizarElementos(analizado.elementos);
	if (elementos.length !== analizado.elementos.length) {
		return null;
	}

	return {
		nombre: analizado.nombre,
		elementos,
		guardadoEn: analizado.guardadoEn
	};
}

export function borrarBorrador(almacen: Storage, clave: string): void {
	validarAlmacen(almacen);
	validarClave(clave);
	try {
		almacen.removeItem(clave);
	} catch {
		return;
	}
}

export function borrarTodosLosBorradores(almacen: Storage): void {
	validarAlmacen(almacen);
	try {
		const clavesABorrar: string[] = [];
		for (let indice = 0; indice < almacen.length; indice += 1) {
			const clave = almacen.key(indice);
			if (clave !== null && clave.startsWith(PREFIJO_BORRADOR)) {
				clavesABorrar.push(clave);
			}
		}
		for (const clave of clavesABorrar) {
			almacen.removeItem(clave);
		}
	} catch {
		return;
	}
}
