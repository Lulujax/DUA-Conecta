import { crearForma, crearTexto, generarId } from './fabrica';
import { ANCHO_HOJA, type Alineacion, type ElementoEditor, type TipoForma } from './tipos';

export type TipoBloque =
	| 'datos'
	| 'renglones'
	| 'caligrafia'
	| 'tabla'
	| 'cuadricula'
	| 'opciones'
	| 'verdadero-falso'
	| 'unir'
	| 'completar'
	| 'recta'
	| 'operacion'
	| 'ficha';

export interface MedidasTabla {
	filas: number;
	columnas: number;
}

const BLOQUES_VALIDOS = new Set<TipoBloque>([
	'datos',
	'renglones',
	'caligrafia',
	'tabla',
	'cuadricula',
	'opciones',
	'verdadero-falso',
	'unir',
	'completar',
	'recta',
	'operacion',
	'ficha'
]);

const MARGEN = 40;
const ANCHO_UTIL = ANCHO_HOJA - MARGEN * 2;
const Y_INICIO = 200;
const COLOR_NEGRO = '#000000';
const COLOR_GRIS = '#999999';
const FUENTE = 'Arial';
const GROSOR_BORDE = 2;

function textoBloque(
	content: string,
	x: number,
	y: number,
	width: number,
	height: number,
	opciones?: { fontSize?: number; textAlign?: Alineacion; color?: string }
): ElementoEditor {
	return crearTexto(1, {
		content,
		x,
		y,
		width,
		height,
		fontSize: opciones?.fontSize ?? 16,
		fontFamily: FUENTE,
		color: opciones?.color ?? COLOR_NEGRO,
		textAlign: opciones?.textAlign ?? 'left'
	});
}

function formaBloque(
	tipo: TipoForma,
	x: number,
	y: number,
	width: number,
	height: number,
	opciones?: { stroke?: string; fill?: string | null; strokeWidth?: number }
): ElementoEditor {
	const base = crearForma(tipo, 1);
	return {
		...base,
		x,
		y,
		width,
		height,
		stroke: opciones?.stroke ?? COLOR_NEGRO,
		fill: opciones?.fill !== undefined ? opciones.fill : null,
		strokeWidth: opciones?.strokeWidth ?? GROSOR_BORDE
	};
}

function crearDatos(): ElementoEditor[] {
	return [
		textoBloque('<b>Nombre:</b>', 40, 40, 76, 24),
		formaBloque('line', 120, 58, 200, 2),
		textoBloque('<b>Fecha:</b>', 330, 40, 66, 24),
		formaBloque('line', 400, 58, 100, 2),
		textoBloque('<b>Grado:</b>', 510, 40, 66, 24),
		formaBloque('line', 580, 58, 80, 2)
	];
}

function crearRenglones(): ElementoEditor[] {
	const elementos: ElementoEditor[] = [];
	for (let i = 0; i < 5; i++) {
		elementos.push(formaBloque('line', MARGEN, Y_INICIO + i * 36, ANCHO_UTIL, 2));
	}
	return elementos;
}

function crearCaligrafia(): ElementoEditor[] {
	const elementos: ElementoEditor[] = [];
	const altoGrupo = 40;
	const separacion = 24;

	for (let i = 0; i < 4; i++) {
		const yBase = Y_INICIO + i * (altoGrupo + separacion);
		elementos.push(formaBloque('line', MARGEN, yBase, ANCHO_UTIL, 2));
		elementos.push(
			formaBloque('dashed', MARGEN, yBase + altoGrupo / 2, ANCHO_UTIL, 2, { stroke: COLOR_GRIS })
		);
		elementos.push(formaBloque('line', MARGEN, yBase + altoGrupo, ANCHO_UTIL, 2));
	}
	return elementos;
}

function crearTabla(medidas?: MedidasTabla): ElementoEditor[] {
	const filas = medidas ? medidas.filas : 3;
	const columnas = medidas ? medidas.columnas : 3;
	if (
		!Number.isInteger(filas) ||
		filas < 1 ||
		filas > 12 ||
		!Number.isInteger(columnas) ||
		columnas < 1 ||
		columnas > 8
	) {
		throw new Error('La tabla puede tener de 1 a 12 filas y de 1 a 8 columnas.');
	}

	const elementos: ElementoEditor[] = [];
	const anchoInterno = ANCHO_UTIL - GROSOR_BORDE;
	const altoFila = 44;
	const pasoY = altoFila - GROSOR_BORDE;
	const bordeDerecho = MARGEN + ANCHO_UTIL;

	for (let f = 0; f < filas; f++) {
		const y = Y_INICIO + f * pasoY;
		for (let c = 0; c < columnas; c++) {
			const x = MARGEN + (c * anchoInterno) / columnas;
			const fin =
				c === columnas - 1
					? bordeDerecho
					: MARGEN + ((c + 1) * anchoInterno) / columnas + GROSOR_BORDE;
			elementos.push(
				formaBloque('rectangle', x, y, fin - x, altoFila, {
					fill: null,
					strokeWidth: GROSOR_BORDE
				}),
				textoBloque('', x + 4, y + 9, fin - x - 8, 26, { textAlign: 'center' })
			);
		}
	}
	return elementos;
}

function crearCuadricula(): ElementoEditor[] {
	const elementos: ElementoEditor[] = [];
	const filas = 10;
	const columnas = 10;
	const lado = 40;
	const paso = lado - GROSOR_BORDE;
	const anchoTotal = (columnas - 1) * paso + lado;
	const xInicio = (ANCHO_HOJA - anchoTotal) / 2;

	for (let f = 0; f < filas; f++) {
		for (let c = 0; c < columnas; c++) {
			elementos.push(
				formaBloque('rectangle', xInicio + c * paso, Y_INICIO + f * paso, lado, lado, {
					fill: null,
					strokeWidth: GROSOR_BORDE
				})
			);
		}
	}
	return elementos;
}

function crearOpciones(): ElementoEditor[] {
	const elementos: ElementoEditor[] = [
		textoBloque('<b>1.</b> Escribe aquí la pregunta', MARGEN, Y_INICIO, ANCHO_UTIL, 28)
	];
	const letras = ['a)', 'b)', 'c)'];

	for (let i = 0; i < letras.length; i++) {
		const yFila = Y_INICIO + 42 + i * 38;
		elementos.push(formaBloque('circle', MARGEN, yFila + 3, 22, 22, { fill: null }));
		elementos.push(textoBloque(`${letras[i]} Opción`, MARGEN + 32, yFila, 220, 24));
	}
	return elementos;
}

function crearVerdaderoFalso(): ElementoEditor[] {
	const elementos: ElementoEditor[] = [];
	for (let i = 0; i < 3; i++) {
		const yFila = Y_INICIO + i * 44;
		elementos.push(textoBloque('Escribe aquí la frase', MARGEN, yFila + 5, 520, 24));
		elementos.push(formaBloque('rectangle', 580, yFila, 34, 34, { fill: null }));
		elementos.push(textoBloque('V', 580, yFila + 5, 34, 24, { textAlign: 'center' }));
		elementos.push(formaBloque('rectangle', 626, yFila, 34, 34, { fill: null }));
		elementos.push(textoBloque('F', 626, yFila + 5, 34, 24, { textAlign: 'center' }));
	}
	return elementos;
}

function crearUnir(): ElementoEditor[] {
	const elementos: ElementoEditor[] = [];
	for (let i = 0; i < 4; i++) {
		const yFila = Y_INICIO + i * 48;
		elementos.push(textoBloque('Palabra', MARGEN, yFila, 180, 26, { textAlign: 'right' }));
		elementos.push(
			formaBloque('circle', 232, yFila + 10, 10, 10, {
				fill: COLOR_NEGRO,
				stroke: COLOR_NEGRO,
				strokeWidth: 1
			})
		);
		elementos.push(
			formaBloque('circle', 458, yFila + 10, 10, 10, {
				fill: COLOR_NEGRO,
				stroke: COLOR_NEGRO,
				strokeWidth: 1
			})
		);
		elementos.push(textoBloque('Pareja', 480, yFila, 180, 26, { textAlign: 'left' }));
	}
	return elementos;
}

function crearCompletar(): ElementoEditor[] {
	const elementos: ElementoEditor[] = [];
	for (let i = 0; i < 3; i++) {
		elementos.push(
			textoBloque('El niño ______________ en la escuela.', MARGEN, Y_INICIO + i * 50, ANCHO_UTIL, 28)
		);
	}
	return elementos;
}

function crearRecta(): ElementoEditor[] {
	const elementos: ElementoEditor[] = [
		formaBloque('arrow', MARGEN, Y_INICIO, ANCHO_UTIL, 20, { fill: null })
	];
	for (let n = 0; n <= 10; n++) {
		const xMarca = 56 + n * 56;
		elementos.push(
			formaBloque('rectangle', xMarca - 1.5, Y_INICIO + 3, 3, 14, {
				fill: COLOR_NEGRO,
				stroke: COLOR_NEGRO,
				strokeWidth: 1
			})
		);
		elementos.push(
			textoBloque(String(n), xMarca - 16, Y_INICIO + 24, 32, 24, { textAlign: 'center' })
		);
	}
	return elementos;
}

function crearOperacion(): ElementoEditor[] {
	return [
		formaBloque('rectangle', 270, Y_INICIO, 160, 130, { fill: null }),
		textoBloque('12', 320, Y_INICIO + 14, 90, 28, { fontSize: 22, textAlign: 'right' }),
		textoBloque('+', 284, Y_INICIO + 48, 30, 28, { fontSize: 22, textAlign: 'center' }),
		textoBloque('15', 320, Y_INICIO + 48, 90, 28, { fontSize: 22, textAlign: 'right' }),
		formaBloque('line', 284, Y_INICIO + 84, 126, 2)
	];
}

function crearFicha(): ElementoEditor[] {
	return [
		textoBloque('<b>¡Gana tu ficha aquí!</b>', 332, 950, 200, 24),
		formaBloque('line', 540, 968, 120, 2)
	];
}

export function crearBloque(
	tipo: TipoBloque,
	capaInicial: number,
	medidas?: MedidasTabla
): ElementoEditor[] {
	if (!BLOQUES_VALIDOS.has(tipo)) {
		throw new Error('El tipo de bloque no es válido.');
	}
	if (!Number.isFinite(capaInicial)) {
		throw new Error('La capa inicial del bloque debe ser un número finito.');
	}

	let elementos: ElementoEditor[];
	switch (tipo) {
		case 'datos':
			elementos = crearDatos();
			break;
		case 'renglones':
			elementos = crearRenglones();
			break;
		case 'caligrafia':
			elementos = crearCaligrafia();
			break;
		case 'tabla':
			elementos = crearTabla(medidas);
			break;
		case 'cuadricula':
			elementos = crearCuadricula();
			break;
		case 'opciones':
			elementos = crearOpciones();
			break;
		case 'verdadero-falso':
			elementos = crearVerdaderoFalso();
			break;
		case 'unir':
			elementos = crearUnir();
			break;
		case 'completar':
			elementos = crearCompletar();
			break;
		case 'recta':
			elementos = crearRecta();
			break;
		case 'operacion':
			elementos = crearOperacion();
			break;
		case 'ficha':
			elementos = crearFicha();
			break;
	}

	const grupo = generarId();
	return elementos.map((elemento, indice) => ({
		...elemento,
		z: capaInicial + indice,
		group: grupo
	}));
}
