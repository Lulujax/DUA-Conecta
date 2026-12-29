import { crearImagen, crearTexto, generarId } from './fabrica';
import type { ElementoEditor } from './tipos';

export interface PalabraFrase {
	texto: string;
	buscar: string | null;
}

export interface PictogramaCasilla {
	id: number;
	url: string;
}

export interface CasillaPictograma {
	texto: string;
	pictograma: PictogramaCasilla | null;
}

export type ElementoConPictograma = ElementoEditor & { pictogram?: number };

export const MAXIMO_PALABRAS_FRASE = 12;

const MARGEN = 40;
const Y_INICIO = 200;
const ANCHO_CASILLA = 100;
const TAMANO_IMAGEN = 84;
const MAXIMO_POR_FILA = 6;
const SEPARACION_X = 4;
const SEPARACION_IMAGEN_TEXTO = 6;
const ALTO_TEXTO = 24;
const SEPARACION_FILAS = 16;
const PASO_Y = TAMANO_IMAGEN + SEPARACION_IMAGEN_TEXTO + ALTO_TEXTO + SEPARACION_FILAS;

const PALABRAS_SIN_PICTOGRAMA = new Set<string>([
	'el',
	'la',
	'los',
	'las',
	'lo',
	'un',
	'una',
	'unos',
	'unas',
	'al',
	'del',
	'a',
	'ante',
	'bajo',
	'cabe',
	'con',
	'contra',
	'de',
	'desde',
	'durante',
	'en',
	'entre',
	'hacia',
	'hasta',
	'mediante',
	'para',
	'por',
	'según',
	'sin',
	'so',
	'sobre',
	'tras',
	'versus',
	'vía',
	'y',
	'e',
	'ni',
	'o',
	'u',
	'pero',
	'mas',
	'sino',
	'aunque',
	'porque',
	'pues',
	'que',
	'si',
	'mientras',
	'luego',
	'conque',
	'me',
	'te',
	'se',
	'nos',
	'os',
	'le',
	'les'
]);

function limpiarParaBusqueda(palabra: string): string {
	return palabra.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '').toLowerCase();
}

export function separarFrase(frase: string): PalabraFrase[] {
	if (typeof frase !== 'string') {
		throw new Error('La frase debe ser un texto.');
	}
	const fragmentos = frase
		.trim()
		.split(/\s+/)
		.filter((fragmento) => fragmento.length > 0);

	if (fragmentos.length === 0) {
		throw new Error('Escribe una frase con al menos una palabra.');
	}
	if (fragmentos.length > MAXIMO_PALABRAS_FRASE) {
		throw new Error(`La frase puede tener como máximo ${MAXIMO_PALABRAS_FRASE} palabras.`);
	}

	const tieneAlgunaPalabra = fragmentos.some((fragmento) => limpiarParaBusqueda(fragmento).length > 0);
	if (!tieneAlgunaPalabra) {
		throw new Error('Escribe una frase con al menos una palabra.');
	}

	return fragmentos.map((texto) => {
		const limpia = limpiarParaBusqueda(texto);
		const buscar = limpia.length > 0 && !PALABRAS_SIN_PICTOGRAMA.has(limpia) ? limpia : null;
		return { texto, buscar };
	});
}

function validarCasilla(casilla: CasillaPictograma): void {
	if (!casilla || typeof casilla.texto !== 'string' || casilla.texto.trim().length === 0) {
		throw new Error('Cada casilla debe tener una palabra válida.');
	}
	if (casilla.pictograma !== null) {
		if (
			!casilla.pictograma ||
			!Number.isInteger(casilla.pictograma.id) ||
			casilla.pictograma.id <= 0
		) {
			throw new Error('El identificador del pictograma debe ser un entero positivo.');
		}
		if (typeof casilla.pictograma.url !== 'string' || casilla.pictograma.url.trim().length === 0) {
			throw new Error('La dirección del pictograma es obligatoria.');
		}
	}
}

export function crearFilaPictogramas(
	casillas: readonly CasillaPictograma[],
	zInicial: number
): ElementoConPictograma[] {
	if (!Array.isArray(casillas) || casillas.length === 0) {
		throw new Error('Debes indicar al menos una casilla para crear la frase con pictogramas.');
	}
	if (casillas.length > MAXIMO_PALABRAS_FRASE) {
		throw new Error(`La frase puede tener como máximo ${MAXIMO_PALABRAS_FRASE} casillas.`);
	}
	if (!Number.isFinite(zInicial)) {
		throw new Error('La capa inicial debe ser un número finito.');
	}

	const elementos: ElementoConPictograma[] = [];
	const margenImagen = (ANCHO_CASILLA - TAMANO_IMAGEN) / 2;

	for (let i = 0; i < casillas.length; i++) {
		const casilla = casillas[i];
		validarCasilla(casilla);

		const fila = Math.floor(i / MAXIMO_POR_FILA);
		const columna = i % MAXIMO_POR_FILA;
		const xCasilla = MARGEN + columna * (ANCHO_CASILLA + SEPARACION_X);
		const yFila = Y_INICIO + fila * PASO_Y;

		if (casilla.pictograma !== null) {
			const imagen: ElementoConPictograma = {
				...crearImagen(
					casilla.pictograma.url.trim(),
					TAMANO_IMAGEN,
					TAMANO_IMAGEN,
					xCasilla + margenImagen,
					yFila,
					1
				),
				pictogram: casilla.pictograma.id
			};
			elementos.push(imagen);
		}

		elementos.push(
			crearTexto(1, {
				content: casilla.texto.trim(),
				x: xCasilla,
				y: yFila + TAMANO_IMAGEN + SEPARACION_IMAGEN_TEXTO,
				width: ANCHO_CASILLA,
				height: ALTO_TEXTO,
				fontSize: 16,
				fontFamily: 'Arial',
				color: '#000000',
				textAlign: 'center'
			})
		);
	}

	const grupo = generarId();
	return elementos.map((elemento, indice) => ({
		...elemento,
		z: zInicial + indice,
		group: grupo
	}));
}
