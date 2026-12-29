const PROHIBIDOS_WINDOWS = /[<>:"/\\|?*\u0000-\u001f]/g;
const LONGITUD_MAXIMA = 80;
const NOMBRE_POR_DEFECTO = 'actividad';

export function crearNombrePdf(nombre: string): string {
	if (typeof nombre !== 'string') {
		throw new Error('El nombre para el archivo PDF debe ser un texto.');
	}
	const limpio = nombre
		.replace(PROHIBIDOS_WINDOWS, '')
		.trim()
		.replace(/\s+/g, '_')
		.replace(/^\.+|\.+$/g, '')
		.slice(0, LONGITUD_MAXIMA);
	const base = limpio.length > 0 ? limpio : NOMBRE_POR_DEFECTO;
	return `DUA-Conecta_${base}.pdf`;
}
