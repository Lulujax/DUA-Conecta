export interface PasoGuia {
	readonly titulo: string;
	readonly texto: string;
	readonly objetivo: string;
}

export const CLAVE_GUIA_VISTA = 'dua_conecta_guia_vista';

export const PASOS_GUIA: readonly PasoGuia[] = Object.freeze([
	Object.freeze({
		titulo: 'Agrega piezas a tu hoja',
		texto: 'Usa el panel para sumar textos, imágenes, formas o bloques listos para clase.',
		objetivo: 'agregar'
	}),
	Object.freeze({
		titulo: 'Edita cualquier texto',
		texto: 'Haz doble clic o doble toque sobre un texto de la hoja para cambiar lo que dice.',
		objetivo: 'hoja'
	}),
	Object.freeze({
		titulo: 'Ordena o borra elementos',
		texto: 'Selecciona una pieza para moverla, alinearla, cambiarla de capa o quitarla.',
		objetivo: 'ordenar'
	}),
	Object.freeze({
		titulo: 'Descarga tu actividad en PDF',
		texto: 'Cuando termines, guarda tu avance y descarga el PDF listo para imprimir.',
		objetivo: 'descargar'
	})
]);

export function guiaVista(almacen: Storage | null | undefined): boolean {
	if (!almacen || typeof almacen.getItem !== 'function') {
		return false;
	}
	try {
		return almacen.getItem(CLAVE_GUIA_VISTA) === '1';
	} catch {
		return false;
	}
}

export function marcarGuiaVista(almacen: Storage | null | undefined): void {
	if (!almacen || typeof almacen.setItem !== 'function') {
		return;
	}
	try {
		almacen.setItem(CLAVE_GUIA_VISTA, '1');
	} catch {
		return;
	}
}
