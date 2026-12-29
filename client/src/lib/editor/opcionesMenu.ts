export type AccionMenu =
	| 'copiar'
	| 'cortar'
	| 'pegar'
	| 'duplicar'
	| 'frente'
	| 'fondo'
	| 'agrupar'
	| 'desagrupar'
	| 'bloquear'
	| 'desbloquear'
	| 'borrar'
	| 'seleccionar-todo';

export interface OpcionMenu {
	accion: AccionMenu;
	texto: string;
	atajo: string | null;
}

export interface ContextoMenu {
	seleccionados: number;
	bloqueado: boolean;
	agrupado: boolean;
	hayCopiado: boolean;
	sobreElemento: boolean;
}

export interface DatosPosicionMenu {
	x: number;
	y: number;
	ancho: number;
	alto: number;
	anchoPantalla: number;
	altoPantalla: number;
}

export const MARGEN_MENU = 8;

function validarContexto(contexto: ContextoMenu): void {
	if (!contexto || typeof contexto !== 'object') {
		throw new Error('El contexto del menú es obligatorio.');
	}
	if (!Number.isInteger(contexto.seleccionados) || contexto.seleccionados < 0) {
		throw new Error('La cantidad de seleccionados debe ser un entero mayor o igual a cero.');
	}
	if (
		typeof contexto.bloqueado !== 'boolean' ||
		typeof contexto.agrupado !== 'boolean' ||
		typeof contexto.hayCopiado !== 'boolean' ||
		typeof contexto.sobreElemento !== 'boolean'
	) {
		throw new Error('Los indicadores del contexto del menú deben ser booleanos.');
	}
}

export function opcionesMenu(contexto: ContextoMenu): OpcionMenu[] {
	validarContexto(contexto);

	if (!contexto.sobreElemento) {
		const opcionesEspacio: OpcionMenu[] = [];
		if (contexto.hayCopiado) {
			opcionesEspacio.push({ accion: 'pegar', texto: 'Pegar', atajo: 'Ctrl+V' });
		}
		opcionesEspacio.push({
			accion: 'seleccionar-todo',
			texto: 'Seleccionar todo',
			atajo: 'Ctrl+A'
		});
		return opcionesEspacio;
	}

	if (contexto.seleccionados === 0) {
		return [];
	}

	if (contexto.bloqueado) {
		return [
			{ accion: 'copiar', texto: 'Copiar', atajo: 'Ctrl+C' },
			{ accion: 'desbloquear', texto: 'Desbloquear', atajo: null }
		];
	}

	const opciones: OpcionMenu[] = [
		{ accion: 'copiar', texto: 'Copiar', atajo: 'Ctrl+C' },
		{ accion: 'cortar', texto: 'Cortar', atajo: 'Ctrl+X' },
		{ accion: 'duplicar', texto: 'Duplicar', atajo: 'Ctrl+D' },
		{ accion: 'frente', texto: 'Al frente', atajo: null },
		{ accion: 'fondo', texto: 'Al fondo', atajo: null }
	];

	if (contexto.agrupado) {
		opciones.push({ accion: 'desagrupar', texto: 'Desagrupar', atajo: 'Ctrl+Shift+G' });
	} else if (contexto.seleccionados >= 2) {
		opciones.push({ accion: 'agrupar', texto: 'Agrupar', atajo: 'Ctrl+G' });
	}

	opciones.push(
		{ accion: 'bloquear', texto: 'Bloquear', atajo: null },
		{ accion: 'borrar', texto: 'Borrar', atajo: 'Supr' }
	);

	return opciones;
}

export function posicionMenu(datos: DatosPosicionMenu): { x: number; y: number } {
	if (!datos || typeof datos !== 'object') {
		throw new Error('Los datos de posición del menú son obligatorios.');
	}
	const { x, y, ancho, alto, anchoPantalla, altoPantalla } = datos;
	if (
		!Number.isFinite(x) ||
		!Number.isFinite(y) ||
		!Number.isFinite(ancho) ||
		!Number.isFinite(alto) ||
		!Number.isFinite(anchoPantalla) ||
		!Number.isFinite(altoPantalla)
	) {
		throw new Error('Las coordenadas y dimensiones del menú deben ser números finitos.');
	}
	if (ancho < 0 || alto < 0) {
		throw new Error('Las dimensiones del menú no pueden ser negativas.');
	}
	if (anchoPantalla <= 0 || altoPantalla <= 0) {
		throw new Error('Las dimensiones de la pantalla deben ser positivas.');
	}

	const maxX = anchoPantalla - ancho - MARGEN_MENU;
	const maxY = altoPantalla - alto - MARGEN_MENU;

	return {
		x: Math.max(MARGEN_MENU, Math.min(x, maxX)),
		y: Math.max(MARGEN_MENU, Math.min(y, maxY))
	};
}
