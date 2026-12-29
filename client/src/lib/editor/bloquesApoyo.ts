import { crearForma, crearTexto, generarId } from './fabrica';
import { ANCHO_HOJA, type Alineacion, type ElementoEditor, type TipoForma } from './tipos';

export type TipoBloqueApoyo = 'rutina' | 'primero-despues' | 'tablero-fichas' | 'tarjetas';

export interface LimiteApoyo {
	readonly minimo: number;
	readonly maximo: number;
	readonly defecto: number;
}

export const LIMITES_APOYO = {
	rutina: { minimo: 3, maximo: 8, defecto: 5 },
	'tablero-fichas': { minimo: 3, maximo: 10, defecto: 5 },
	tarjetas: { minimo: 2, maximo: 12, defecto: 6 }
} as const satisfies Record<'rutina' | 'tablero-fichas' | 'tarjetas', LimiteApoyo>;

const BLOQUES_APOYO_VALIDOS = new Set<TipoBloqueApoyo>([
	'rutina',
	'primero-despues',
	'tablero-fichas',
	'tarjetas'
]);

const MARGEN = 40;
const ANCHO_UTIL = ANCHO_HOJA - MARGEN * 2;
const Y_INICIO = 200;
const COLOR_NEGRO = '#000000';
const FUENTE = 'Arial';
const GROSOR_BORDE = 2;

const PASOS_EJEMPLO: readonly string[] = [
	'Llegar y saludar',
	'Trabajar en la mesa',
	'Descanso y agua',
	'Leer un cuento',
	'Ordenar los útiles',
	'Jugar en el patio',
	'Lavar las manos',
	'Despedirse'
];

function textoApoyo(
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

function formaApoyo(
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

function resolverCantidad(
	tipo: keyof typeof LIMITES_APOYO,
	cantidad: number | undefined,
	etiqueta: string
): number {
	const limite = LIMITES_APOYO[tipo];
	if (cantidad === undefined) {
		return limite.defecto;
	}
	if (!Number.isInteger(cantidad) || cantidad < limite.minimo || cantidad > limite.maximo) {
		throw new Error(
			`La cantidad de ${etiqueta} debe ser un número entero entre ${limite.minimo} y ${limite.maximo}.`
		);
	}
	return cantidad;
}

function crearRutina(cantidad: number): ElementoEditor[] {
	const elementos: ElementoEditor[] = [
		textoApoyo('<b>Rutina del día</b>', MARGEN, Y_INICIO, 540, 28, { fontSize: 18 }),
		textoApoyo('<b>Hecho</b>', 600, Y_INICIO + 4, 60, 24, { textAlign: 'right' })
	];
	const altoFila = 60;
	const pasoY = 70;
	const yInicioFilas = Y_INICIO + 38;

	for (let i = 0; i < cantidad; i++) {
		const yFila = yInicioFilas + i * pasoY;
		elementos.push(
			textoApoyo(`<b>${i + 1}.</b>`, MARGEN, yFila + 18, 30, 24, { textAlign: 'center' }),
			formaApoyo('rectangle', 78, yFila, altoFila, altoFila, { fill: null }),
			textoApoyo(PASOS_EJEMPLO[i], 152, yFila + 18, 450, 24),
			formaApoyo('rectangle', 620, yFila + 10, 40, 40, { fill: null })
		);
	}
	return elementos;
}

function crearPrimeroDespues(): ElementoEditor[] {
	const anchoCasilla = 280;
	const xIzquierda = MARGEN;
	const xDerecha = 380;
	const yTitulo = Y_INICIO;
	const yDibujo = Y_INICIO + 36;
	const altoDibujo = 180;
	const yTexto = yDibujo + altoDibujo + 8;

	return [
		textoApoyo('<b>Primero</b>', xIzquierda, yTitulo, anchoCasilla, 28, {
			fontSize: 18,
			textAlign: 'center'
		}),
		formaApoyo('rectangle', xIzquierda, yDibujo, anchoCasilla, altoDibujo, { fill: null }),
		textoApoyo('Termino mi tarea', xIzquierda, yTexto, anchoCasilla, 26, { textAlign: 'center' }),
		formaApoyo('arrow', 330, yDibujo + (altoDibujo - 20) / 2, 40, 20, { fill: null }),
		textoApoyo('<b>Después</b>', xDerecha, yTitulo, anchoCasilla, 28, {
			fontSize: 18,
			textAlign: 'center'
		}),
		formaApoyo('rectangle', xDerecha, yDibujo, anchoCasilla, altoDibujo, { fill: null }),
		textoApoyo('Juego un rato', xDerecha, yTexto, anchoCasilla, 26, { textAlign: 'center' })
	];
}

function crearTableroFichas(cantidad: number): ElementoEditor[] {
	const elementos: ElementoEditor[] = [
		textoApoyo('<b>Estoy trabajando para:</b>', MARGEN, Y_INICIO, 210, 26),
		textoApoyo('Terminar mis actividades', 260, Y_INICIO, 400, 26),
		formaApoyo('line', 260, Y_INICIO + 28, 400, 2)
	];

	const ladoFicha = 84;
	const separacionX = 16;
	const separacionY = 14;
	const yFichas = Y_INICIO + 46;
	const filas = cantidad > 5 ? 2 : 1;
	const primeraFila = filas === 2 ? Math.ceil(cantidad / 2) : cantidad;
	const conteosPorFila = filas === 2 ? [primeraFila, cantidad - primeraFila] : [cantidad];

	for (let fila = 0; fila < conteosPorFila.length; fila++) {
		const totalFila = conteosPorFila[fila];
		const anchoFila = totalFila * ladoFicha + (totalFila - 1) * separacionX;
		const xInicioFila = MARGEN + (ANCHO_UTIL - anchoFila) / 2;
		const yFila = yFichas + fila * (ladoFicha + separacionY);

		for (let col = 0; col < totalFila; col++) {
			elementos.push(
				formaApoyo('circle', xInicioFila + col * (ladoFicha + separacionX), yFila, ladoFicha, ladoFicha, {
					fill: null
				})
			);
		}
	}

	const altoFichas = filas * ladoFicha + (filas - 1) * separacionY;
	const yPremio = yFichas + altoFichas + 16;

	elementos.push(
		formaApoyo('rectangle', MARGEN, yPremio, ladoFicha, ladoFicha, { fill: null }),
		textoApoyo('<b>Premio:</b>', 140, yPremio + 10, 90, 26),
		textoApoyo('Elegir un juego o cuento', 238, yPremio + 10, 422, 26),
		formaApoyo('line', 238, yPremio + 40, 422, 2)
	);

	return elementos;
}

function crearContornoPunteado(
	x: number,
	y: number,
	width: number,
	height: number
): ElementoEditor[] {
	return [
		formaApoyo('dashed', x, y, width, GROSOR_BORDE),
		formaApoyo('dashed', x, y + height - GROSOR_BORDE, width, GROSOR_BORDE),
		formaApoyo('dashed', x, y + GROSOR_BORDE, GROSOR_BORDE, height - GROSOR_BORDE * 2),
		formaApoyo(
			'dashed',
			x + width - GROSOR_BORDE,
			y + GROSOR_BORDE,
			GROSOR_BORDE,
			height - GROSOR_BORDE * 2
		)
	];
}

function crearTarjetas(cantidad: number): ElementoEditor[] {
	const columnas = cantidad <= 2 || cantidad === 4 ? 2 : 3;
	const separacionX = 16;
	const separacionY = 14;
	const anchoTarjeta = (ANCHO_UTIL - (columnas - 1) * separacionX) / columnas;
	const altoTarjeta = 148;
	const elementos: ElementoEditor[] = [];

	for (let i = 0; i < cantidad; i++) {
		const fila = Math.floor(i / columnas);
		const col = i % columnas;
		const x = MARGEN + col * (anchoTarjeta + separacionX);
		const y = Y_INICIO + fila * (altoTarjeta + separacionY);

		elementos.push(
			...crearContornoPunteado(x, y, anchoTarjeta, altoTarjeta),
			formaApoyo('rectangle', x + 18, y + 12, anchoTarjeta - 36, 90, { fill: null }),
			textoApoyo(`Tarjeta ${i + 1}`, x + 10, y + 112, anchoTarjeta - 20, 24, {
				textAlign: 'center'
			})
		);
	}

	return elementos;
}

export function crearBloqueApoyo(
	tipo: TipoBloqueApoyo,
	zInicial: number,
	cantidad?: number
): ElementoEditor[] {
	if (!BLOQUES_APOYO_VALIDOS.has(tipo)) {
		throw new Error('El tipo de bloque de apoyo no es válido.');
	}
	if (!Number.isFinite(zInicial)) {
		throw new Error('La capa inicial del bloque debe ser un número finito.');
	}

	let elementos: ElementoEditor[];
	switch (tipo) {
		case 'rutina':
			elementos = crearRutina(resolverCantidad('rutina', cantidad, 'pasos'));
			break;
		case 'primero-despues':
			elementos = crearPrimeroDespues();
			break;
		case 'tablero-fichas':
			elementos = crearTableroFichas(resolverCantidad('tablero-fichas', cantidad, 'fichas'));
			break;
		case 'tarjetas':
			elementos = crearTarjetas(resolverCantidad('tarjetas', cantidad, 'tarjetas'));
			break;
	}

	const grupo = generarId();
	return elementos.map((elemento, indice) => ({
		...elemento,
		z: zInicial + indice,
		group: grupo
	}));
}
