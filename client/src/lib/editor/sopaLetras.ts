import { crearForma, crearTexto, generarId } from './fabrica';
import { ANCHO_HOJA, type ElementoEditor } from './tipos';

export interface OpcionesSopa {
	diagonales: boolean;
	azar?: () => number;
}

export interface ResultadoSopa {
	cuadricula: string[][];
	palabras: string[];
}

interface Direccion {
	readonly df: number;
	readonly dc: number;
}

interface Ubicacion {
	readonly fila: number;
	readonly columna: number;
	readonly direccion: Direccion;
}

const MINIMO_PALABRAS = 3;
const MAXIMO_PALABRAS = 10;
const MINIMO_LETRAS = 2;
const MAXIMO_LETRAS = 12;
const LADO_MINIMO = 8;
const LADO_MAXIMO = 14;
const INTENTOS_POR_LADO = 40;
const LETRAS_ESPANOL = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';
const MARCADOR_ENIE = '\u0000';

const DIRECCION_HORIZONTAL: Direccion = { df: 0, dc: 1 };
const DIRECCION_VERTICAL: Direccion = { df: 1, dc: 0 };
const DIRECCION_DIAGONAL: Direccion = { df: 1, dc: 1 };

const MARGEN = 40;
const ANCHO_UTIL = ANCHO_HOJA - MARGEN * 2;
const Y_INICIO = 200;
const COLOR_NEGRO = '#000000';
const GROSOR_BORDE = 2;
const RELLENO_MARCO = 12;

function indiceAleatorio(cantidad: number, azar: () => number): number {
	const valor = azar();
	if (!Number.isFinite(valor)) {
		return 0;
	}
	const acotado = Math.min(Math.max(valor, 0), 0.9999999);
	return Math.floor(acotado * cantidad);
}

function normalizarPalabra(cruda: unknown): string {
	if (typeof cruda !== 'string') {
		throw new Error('Todas las palabras de la sopa de letras deben ser texto.');
	}
	const limpia = cruda.trim();
	if (limpia.length === 0) {
		throw new Error('No se permiten palabras vacías en la sopa de letras.');
	}
	const protegida = limpia.normalize('NFC').replace(/[ñÑ]/g, MARCADOR_ENIE);
	const normalizada = protegida
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/\u0000/g, 'Ñ')
		.toUpperCase();

	if (!/^[A-ZÑ]+$/.test(normalizada)) {
		throw new Error(`La palabra «${limpia}» solo puede contener letras.`);
	}
	if (normalizada.length < MINIMO_LETRAS || normalizada.length > MAXIMO_LETRAS) {
		throw new Error(
			`La palabra «${limpia}» debe tener entre ${MINIMO_LETRAS} y ${MAXIMO_LETRAS} letras.`
		);
	}
	return normalizada;
}

function validarYNormalizarPalabras(palabras: readonly string[]): string[] {
	if (!Array.isArray(palabras)) {
		throw new Error('La lista de palabras debe ser un arreglo.');
	}
	if (palabras.length < MINIMO_PALABRAS || palabras.length > MAXIMO_PALABRAS) {
		throw new Error(
			`La sopa de letras debe tener entre ${MINIMO_PALABRAS} y ${MAXIMO_PALABRAS} palabras.`
		);
	}

	const vistas = new Set<string>();
	const normalizadas: string[] = [];

	for (const cruda of palabras) {
		const normalizada = normalizarPalabra(cruda);
		if (vistas.has(normalizada)) {
			throw new Error(`La palabra «${cruda.trim()}» está repetida en la sopa de letras.`);
		}
		vistas.add(normalizada);
		normalizadas.push(normalizada);
	}

	return normalizadas;
}

function validarOpciones(opciones: OpcionesSopa): { diagonales: boolean; azar: () => number } {
	if (!opciones || typeof opciones.diagonales !== 'boolean') {
		throw new Error('Las opciones de la sopa de letras no son válidas.');
	}
	if (opciones.azar !== undefined && typeof opciones.azar !== 'function') {
		throw new Error('La función de azar debe ser una función válida.');
	}
	return {
		diagonales: opciones.diagonales,
		azar: opciones.azar ?? Math.random
	};
}

function crearCuadriculaVacia(lado: number): string[][] {
	return Array.from({ length: lado }, () => Array.from({ length: lado }, () => ''));
}

function cabeEnUbicacion(
	cuadricula: readonly (readonly string[])[],
	palabra: string,
	ubicacion: Ubicacion
): boolean {
	const lado = cuadricula.length;
	const { fila, columna, direccion } = ubicacion;
	const filaFinal = fila + (palabra.length - 1) * direccion.df;
	const columnaFinal = columna + (palabra.length - 1) * direccion.dc;
	if (filaFinal >= lado || columnaFinal >= lado) {
		return false;
	}
	for (let i = 0; i < palabra.length; i++) {
		const actual = cuadricula[fila + i * direccion.df][columna + i * direccion.dc];
		if (actual !== '' && actual !== palabra[i]) {
			return false;
		}
	}
	return true;
}

function listarUbicacionesValidas(
	cuadricula: readonly (readonly string[])[],
	palabra: string,
	direcciones: readonly Direccion[]
): Ubicacion[] {
	const lado = cuadricula.length;
	const validas: Ubicacion[] = [];
	for (const direccion of direcciones) {
		const maxFila = direccion.df === 0 ? lado - 1 : lado - palabra.length;
		const maxColumna = direccion.dc === 0 ? lado - 1 : lado - palabra.length;
		for (let fila = 0; fila <= maxFila; fila++) {
			for (let columna = 0; columna <= maxColumna; columna++) {
				const candidata: Ubicacion = { fila, columna, direccion };
				if (cabeEnUbicacion(cuadricula, palabra, candidata)) {
					validas.push(candidata);
				}
			}
		}
	}
	return validas;
}

function colocarPalabra(cuadricula: string[][], palabra: string, ubicacion: Ubicacion): void {
	const { fila, columna, direccion } = ubicacion;
	for (let i = 0; i < palabra.length; i++) {
		cuadricula[fila + i * direccion.df][columna + i * direccion.dc] = palabra[i];
	}
}

function intentarArmarCuadricula(
	palabrasOrdenadas: readonly string[],
	lado: number,
	direcciones: readonly Direccion[],
	azar: () => number
): string[][] | null {
	const cuadricula = crearCuadriculaVacia(lado);
	for (const palabra of palabrasOrdenadas) {
		const candidatas = listarUbicacionesValidas(cuadricula, palabra, direcciones);
		if (candidatas.length === 0) {
			return null;
		}
		const elegida = candidatas[indiceAleatorio(candidatas.length, azar)];
		colocarPalabra(cuadricula, palabra, elegida);
	}
	return cuadricula;
}

function rellenarCuadricula(cuadricula: string[][], azar: () => number): void {
	for (let fila = 0; fila < cuadricula.length; fila++) {
		for (let col = 0; col < cuadricula[fila].length; col++) {
			if (cuadricula[fila][col] === '') {
				cuadricula[fila][col] = LETRAS_ESPANOL[indiceAleatorio(LETRAS_ESPANOL.length, azar)];
			}
		}
	}
}

function contienePalabra(
	cuadricula: readonly (readonly string[])[],
	palabra: string,
	direcciones: readonly Direccion[]
): boolean {
	const lado = cuadricula.length;
	for (const direccion of direcciones) {
		const maxFila = direccion.df === 0 ? lado - 1 : lado - palabra.length;
		const maxColumna = direccion.dc === 0 ? lado - 1 : lado - palabra.length;
		for (let fila = 0; fila <= maxFila; fila++) {
			for (let columna = 0; columna <= maxColumna; columna++) {
				let coincide = true;
				for (let i = 0; i < palabra.length; i++) {
					if (cuadricula[fila + i * direccion.df][columna + i * direccion.dc] !== palabra[i]) {
						coincide = false;
						break;
					}
				}
				if (coincide) {
					return true;
				}
			}
		}
	}
	return false;
}

export function generarSopa(palabras: string[], opciones: OpcionesSopa): ResultadoSopa {
	const normalizadas = validarYNormalizarPalabras(palabras);
	const { diagonales, azar } = validarOpciones(opciones);

	const direcciones: readonly Direccion[] = diagonales
		? [DIRECCION_HORIZONTAL, DIRECCION_VERTICAL, DIRECCION_DIAGONAL]
		: [DIRECCION_HORIZONTAL, DIRECCION_VERTICAL];

	const ordenadas = [...normalizadas].sort((a, b) => b.length - a.length);
	const ladoInicial = Math.max(LADO_MINIMO, ordenadas[0].length);

	for (let lado = ladoInicial; lado <= LADO_MAXIMO; lado++) {
		for (let intento = 0; intento < INTENTOS_POR_LADO; intento++) {
			const cuadricula = intentarArmarCuadricula(ordenadas, lado, direcciones, azar);
			if (!cuadricula) {
				continue;
			}
			rellenarCuadricula(cuadricula, azar);
			const todasPresentes = normalizadas.every((palabra) =>
				contienePalabra(cuadricula, palabra, direcciones)
			);
			if (todasPresentes) {
				return {
					cuadricula,
					palabras: normalizadas
				};
			}
		}
	}

	throw new Error(
		'No se pudieron ubicar todas las palabras en la sopa de letras. Prueba con menos palabras o más cortas.'
	);
}

function tamanoFuenteCuadricula(lado: number): number {
	if (lado <= 10) {
		return 22;
	}
	if (lado <= 12) {
		return 20;
	}
	return 18;
}

export function crearSopa(
	palabras: string[],
	opciones: OpcionesSopa,
	zInicial: number
): ElementoEditor[] {
	if (!Number.isFinite(zInicial)) {
		throw new Error('La capa inicial de la sopa de letras debe ser un número finito.');
	}

	const { cuadricula } = generarSopa(palabras, opciones);
	const palabrasMostradas = palabras.map((palabra) => palabra.trim());
	const lado = cuadricula.length;
	const tamanoFuente = tamanoFuenteCuadricula(lado);
	const altoFila = Math.round(tamanoFuente * 1.5);
	const altoFilas = lado * altoFila;
	const anchoTextoFila = Math.min(
		ANCHO_UTIL - RELLENO_MARCO * 2,
		Math.max(altoFilas, Math.ceil((lado * 2 - 1) * tamanoFuente * 0.72) + 24)
	);
	const anchoMarco = anchoTextoFila + RELLENO_MARCO * 2;
	const altoMarco = altoFilas + RELLENO_MARCO * 2;
	const xMarco = Math.round((ANCHO_HOJA - anchoMarco) / 2);
	const yMarco = Y_INICIO + 38;

	const elementos: ElementoEditor[] = [
		crearTexto(1, {
			content: '<b>Sopa de letras</b>',
			x: MARGEN,
			y: Y_INICIO,
			width: ANCHO_UTIL,
			height: 28,
			fontSize: 18,
			fontFamily: 'Arial',
			color: COLOR_NEGRO,
			textAlign: 'center'
		}),
		{
			...crearForma('rectangle', 1),
			x: xMarco,
			y: yMarco,
			width: anchoMarco,
			height: altoMarco,
			stroke: COLOR_NEGRO,
			fill: null,
			strokeWidth: GROSOR_BORDE
		}
	];

	for (let fila = 0; fila < lado; fila++) {
		elementos.push(
			crearTexto(1, {
				content: cuadricula[fila].join(' '),
				x: xMarco + RELLENO_MARCO,
				y: yMarco + RELLENO_MARCO + fila * altoFila,
				width: anchoTextoFila,
				height: altoFila,
				fontSize: tamanoFuente,
				fontFamily: 'Courier New',
				color: COLOR_NEGRO,
				textAlign: 'center',
				lineHeight: 1.2
			})
		);
	}

	const ySubtitulo = yMarco + altoMarco + 16;
	elementos.push(
		crearTexto(1, {
			content: '<b>Palabras para buscar:</b>',
			x: MARGEN,
			y: ySubtitulo,
			width: ANCHO_UTIL,
			height: 24,
			fontSize: 16,
			fontFamily: 'Arial',
			color: COLOR_NEGRO,
			textAlign: 'center'
		})
	);

	const columnasLista = 3;
	const separacionX = 16;
	const anchoColumna = (ANCHO_UTIL - (columnasLista - 1) * separacionX) / columnasLista;
	const yLista = ySubtitulo + 32;

	for (let i = 0; i < palabrasMostradas.length; i++) {
		const filaLista = Math.floor(i / columnasLista);
		const colLista = i % columnasLista;
		elementos.push(
			crearTexto(1, {
				content: palabrasMostradas[i],
				x: MARGEN + colLista * (anchoColumna + separacionX),
				y: yLista + filaLista * 28,
				width: anchoColumna,
				height: 24,
				fontSize: 16,
				fontFamily: 'Arial',
				color: COLOR_NEGRO,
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
