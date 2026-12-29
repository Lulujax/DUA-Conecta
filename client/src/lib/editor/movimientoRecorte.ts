import { RECORTE_COMPLETO, type ElementoRecortable } from './recorte';

export interface DesplazamientoRecorte {
	dx: number;
	dy: number;
}

export function convertirDesplazamientoARecorte(
	elemento: ElementoRecortable,
	dxPantalla: number,
	dyPantalla: number,
	zoomScale: number
): DesplazamientoRecorte {
	if (
		!elemento ||
		!Number.isFinite(elemento.width) ||
		!Number.isFinite(elemento.height) ||
		elemento.width <= 0 ||
		elemento.height <= 0
	) {
		throw new Error('El elemento a recortar debe tener dimensiones positivas.');
	}
	if (!Number.isFinite(dxPantalla) || !Number.isFinite(dyPantalla)) {
		throw new Error('El desplazamiento del puntero debe contener números finitos.');
	}
	if (!Number.isFinite(zoomScale) || zoomScale <= 0) {
		throw new Error('La escala de visualización debe ser un número positivo.');
	}
	if (elemento.rotation !== undefined && !Number.isFinite(elemento.rotation)) {
		throw new Error('La rotación del elemento debe ser un número finito.');
	}

	const recorteBase = elemento.crop ?? RECORTE_COMPLETO;
	const anchoFoto = elemento.width / recorteBase.width;
	const altoFoto = elemento.height / recorteBase.height;

	const dxHoja = dxPantalla / zoomScale;
	const dyHoja = dyPantalla / zoomScale;

	const radianes = ((elemento.rotation ?? 0) * Math.PI) / 180;
	const coseno = Math.cos(radianes);
	const seno = Math.sin(radianes);

	const dxLocalRotado = dxHoja * coseno + dyHoja * seno;
	const dyLocalRotado = -dxHoja * seno + dyHoja * coseno;

	const dxLocal = elemento.flipX ? -dxLocalRotado : dxLocalRotado;
	const dyLocal = dyLocalRotado;

	return {
		dx: dxLocal / anchoFoto,
		dy: dyLocal / altoFoto
	};
}
