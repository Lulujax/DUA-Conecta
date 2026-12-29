import type { Caja } from './geometria';
import { RECORTE_MINIMO, type ElementoEditor, type Esquina, type Recorte } from './tipos';

export { RECORTE_MINIMO };

export const RECORTE_COMPLETO: Readonly<Recorte> = Object.freeze({
	x: 0,
	y: 0,
	width: 1,
	height: 1
});

export interface EstiloFotoRecortada {
	width: string;
	height: string;
	left: string;
	top: string;
}

export type ElementoRecortable = Pick<
	ElementoEditor,
	'x' | 'y' | 'width' | 'height' | 'crop' | 'rotation' | 'flipX'
>;

const ESQUINAS_VALIDAS = new Set<Esquina>(['tl', 'tr', 'bl', 'br', 't', 'r', 'b', 'l']);
const TOLERANCIA_LIMITE = 1e-12;

function limitar(valor: number, minimo: number, maximo: number): number {
	return Math.min(maximo, Math.max(minimo, valor));
}

function validarRecorte(recorte: Recorte, nombre: string = 'El recorte'): void {
	if (
		!recorte ||
		!Number.isFinite(recorte.x) ||
		!Number.isFinite(recorte.y) ||
		!Number.isFinite(recorte.width) ||
		!Number.isFinite(recorte.height)
	) {
		throw new Error(`${nombre} debe contener coordenadas numéricas finitas.`);
	}
	if (
		recorte.x < 0 ||
		recorte.y < 0 ||
		recorte.width < RECORTE_MINIMO ||
		recorte.height < RECORTE_MINIMO ||
		recorte.x + recorte.width > 1 + TOLERANCIA_LIMITE ||
		recorte.y + recorte.height > 1 + TOLERANCIA_LIMITE
	) {
		throw new Error(`${nombre} debe estar entre 0 y 1 con lado mínimo de ${RECORTE_MINIMO}.`);
	}
}

function ajustarDesdeInicio(
	inicio: number,
	tamano: number,
	delta: number
): { inicio: number; tamano: number } {
	const fin = Math.min(1, inicio + tamano);
	const nuevoTamano = limitar(tamano - delta, RECORTE_MINIMO, fin);
	const nuevoInicio = Math.max(0, fin - nuevoTamano);
	return { inicio: nuevoInicio, tamano: nuevoTamano };
}

function ajustarDesdeFin(
	inicio: number,
	tamano: number,
	delta: number
): { inicio: number; tamano: number } {
	const maximo = Math.max(RECORTE_MINIMO, 1 - inicio);
	const nuevoTamano = limitar(tamano + delta, RECORTE_MINIMO, maximo);
	return { inicio, tamano: nuevoTamano };
}

function formatearPorcentaje(valor: number): string {
	return `${Object.is(valor, -0) ? 0 : valor}%`;
}

export function arrastrarRecorte(
	recorte: Recorte,
	esquina: Esquina,
	dx: number,
	dy: number
): Recorte {
	validarRecorte(recorte);
	if (!ESQUINAS_VALIDAS.has(esquina)) {
		throw new Error('La esquina de recorte no es válida.');
	}
	if (!Number.isFinite(dx) || !Number.isFinite(dy)) {
		throw new Error('El desplazamiento del recorte debe contener números finitos.');
	}

	let ejeX = { inicio: recorte.x, tamano: recorte.width };
	if (esquina === 'tl' || esquina === 'bl' || esquina === 'l') {
		ejeX = ajustarDesdeInicio(recorte.x, recorte.width, dx);
	} else if (esquina === 'tr' || esquina === 'br' || esquina === 'r') {
		ejeX = ajustarDesdeFin(recorte.x, recorte.width, dx);
	}

	let ejeY = { inicio: recorte.y, tamano: recorte.height };
	if (esquina === 'tl' || esquina === 'tr' || esquina === 't') {
		ejeY = ajustarDesdeInicio(recorte.y, recorte.height, dy);
	} else if (esquina === 'bl' || esquina === 'br' || esquina === 'b') {
		ejeY = ajustarDesdeFin(recorte.y, recorte.height, dy);
	}

	return {
		x: ejeX.inicio,
		y: ejeY.inicio,
		width: ejeX.tamano,
		height: ejeY.tamano
	};
}

export function moverRecorte(recorte: Recorte, dx: number, dy: number): Recorte {
	validarRecorte(recorte);
	if (!Number.isFinite(dx) || !Number.isFinite(dy)) {
		throw new Error('El desplazamiento del recorte debe contener números finitos.');
	}

	const maxX = Math.max(0, 1 - recorte.width);
	const maxY = Math.max(0, 1 - recorte.height);

	return {
		x: limitar(recorte.x + dx, 0, maxX),
		y: limitar(recorte.y + dy, 0, maxY),
		width: recorte.width,
		height: recorte.height
	};
}

export function cajaTrasRecorte(elemento: ElementoRecortable, recorteNuevo: Recorte): Caja {
	if (
		!elemento ||
		!Number.isFinite(elemento.x) ||
		!Number.isFinite(elemento.y) ||
		!Number.isFinite(elemento.width) ||
		!Number.isFinite(elemento.height) ||
		elemento.width <= 0 ||
		elemento.height <= 0
	) {
		throw new Error('El elemento a recortar debe tener posición y dimensiones positivas.');
	}
	if (elemento.rotation !== undefined && !Number.isFinite(elemento.rotation)) {
		throw new Error('La rotación del elemento debe ser un número finito.');
	}

	const recorteAnterior = elemento.crop ?? RECORTE_COMPLETO;
	validarRecorte(recorteAnterior, 'El recorte anterior');
	validarRecorte(recorteNuevo, 'El recorte nuevo');

	const anchoFoto = elemento.width / recorteAnterior.width;
	const altoFoto = elemento.height / recorteAnterior.height;
	const nuevoAncho = anchoFoto * recorteNuevo.width;
	const nuevoAlto = altoFoto * recorteNuevo.height;

	const centroAnteriorX = recorteAnterior.x + recorteAnterior.width / 2;
	const centroAnteriorY = recorteAnterior.y + recorteAnterior.height / 2;
	const centroNuevoX = recorteNuevo.x + recorteNuevo.width / 2;
	const centroNuevoY = recorteNuevo.y + recorteNuevo.height / 2;

	const signoHorizontal = elemento.flipX ? -1 : 1;
	const desplazamientoLocalX = signoHorizontal * (centroNuevoX - centroAnteriorX) * anchoFoto;
	const desplazamientoLocalY = (centroNuevoY - centroAnteriorY) * altoFoto;

	const radianes = ((elemento.rotation ?? 0) * Math.PI) / 180;
	const coseno = Math.cos(radianes);
	const seno = Math.sin(radianes);

	const desplazamientoX = desplazamientoLocalX * coseno - desplazamientoLocalY * seno;
	const desplazamientoY = desplazamientoLocalX * seno + desplazamientoLocalY * coseno;

	const centroCajaX = elemento.x + elemento.width / 2 + desplazamientoX;
	const centroCajaY = elemento.y + elemento.height / 2 + desplazamientoY;

	return {
		x: centroCajaX - nuevoAncho / 2,
		y: centroCajaY - nuevoAlto / 2,
		width: nuevoAncho,
		height: nuevoAlto
	};
}

export function estiloFotoRecortada(recorte: Recorte): EstiloFotoRecortada {
	validarRecorte(recorte);
	const ancho = 100 / recorte.width;
	const alto = 100 / recorte.height;
	const izquierda = recorte.x === 0 ? 0 : -(recorte.x / recorte.width) * 100;
	const arriba = recorte.y === 0 ? 0 : -(recorte.y / recorte.height) * 100;

	return {
		width: formatearPorcentaje(ancho),
		height: formatearPorcentaje(alto),
		left: formatearPorcentaje(izquierda),
		top: formatearPorcentaje(arriba)
	};
}
