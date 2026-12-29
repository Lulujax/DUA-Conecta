import { FORMAS_CON_RELLENO, FORMAS_VALIDAS } from './formas';
import type { ElementoEditor, TipoForma } from './tipos';

let ultimoId = 0;

export function generarId(): number {
	const base = Date.now() * 1000;
	ultimoId = Math.max(base, ultimoId + 1);
	return ultimoId;
}

export function siguienteCapa(elementos: readonly ElementoEditor[]): number {
	if (!Array.isArray(elementos)) {
		throw new Error('La lista de elementos debe ser un arreglo.');
	}
	if (elementos.length === 0) {
		return 1;
	}
	const maximoZ = elementos.reduce(
		(maximo, elemento) => (Number.isFinite(elemento.z) ? Math.max(maximo, elemento.z) : maximo),
		0
	);
	return maximoZ + 1;
}

export function crearTexto(
	z: number,
	opciones?: Partial<
		Pick<
			ElementoEditor,
			| 'content'
			| 'x'
			| 'y'
			| 'width'
			| 'height'
			| 'fontSize'
			| 'color'
			| 'textAlign'
			| 'fontFamily'
			| 'lineHeight'
		>
	>
): ElementoEditor {
	if (!Number.isFinite(z)) {
		throw new Error('La capa del texto debe ser un número válido.');
	}
	return {
		id: generarId(),
		type: 'text',
		content: opciones?.content ?? 'Nuevo texto',
		x: opciones?.x ?? 50,
		y: opciones?.y ?? 50,
		width: opciones?.width ?? 200,
		height: opciones?.height ?? 30,
		fontSize: opciones?.fontSize ?? 16,
		color: opciones?.color ?? '#000000',
		textAlign: opciones?.textAlign ?? 'left',
		fontFamily: opciones?.fontFamily ?? 'Arial',
		lineHeight: opciones?.lineHeight ?? 1.4,
		z,
		flipX: false
	};
}

const MEDIDAS_FORMAS: Partial<Record<TipoForma, { width: number; height: number }>> = {
	ellipse: { width: 130, height: 80 },
	bubble: { width: 140, height: 100 }
};

function medidasForma(tipo: TipoForma): { width: number; height: number } {
	const porDefecto = FORMAS_CON_RELLENO.has(tipo) ? { width: 80, height: 80 } : { width: 140, height: 20 };
	return MEDIDAS_FORMAS[tipo] ?? porDefecto;
}

export function crearForma(tipo: TipoForma, z: number): ElementoEditor {
	if (!FORMAS_VALIDAS.has(tipo)) {
		throw new Error('El tipo de forma no es válido.');
	}
	if (!Number.isFinite(z)) {
		throw new Error('La capa de la forma debe ser un número válido.');
	}
	const esCerrada = FORMAS_CON_RELLENO.has(tipo);
	return {
		id: generarId(),
		type: 'shape',
		shapeType: tipo,
		x: 100,
		y: 100,
		...medidasForma(tipo),
		stroke: '#000000',
		fill: esCerrada ? '#EEEEEE' : null,
		strokeWidth: 4,
		rotation: 0,
		z,
		flipX: false
	};
}

export function crearImagen(
	url: string,
	ancho: number,
	alto: number,
	x: number,
	y: number,
	z: number
): ElementoEditor {
	if (typeof url !== 'string' || !url.trim()) {
		throw new Error('La dirección de la imagen es obligatoria.');
	}
	if (!Number.isFinite(ancho) || ancho <= 0 || !Number.isFinite(alto) || alto <= 0) {
		throw new Error('Las dimensiones de la imagen deben ser números positivos.');
	}
	if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) {
		throw new Error('La posición y la capa de la imagen deben ser números válidos.');
	}
	return {
		id: generarId(),
		type: 'image',
		url,
		x,
		y,
		width: ancho,
		height: alto,
		opacity: 1,
		z,
		flipX: false
	};
}

export interface DatosPictograma {
	id: number;
	palabra: string;
	url: string;
}

const TAMANO_PICTOGRAMA = 120;
const SEPARACION_PALABRA_PICTOGRAMA = 6;
const ALTO_PALABRA_PICTOGRAMA = 24;

export function crearPictograma(
	pictograma: DatosPictograma,
	capaInicial: number,
	conPalabra: boolean = true
): ElementoEditor[] {
	if (!pictograma || typeof pictograma !== 'object') {
		throw new Error('Los datos del pictograma son obligatorios.');
	}
	if (!Number.isInteger(pictograma.id) || pictograma.id <= 0) {
		throw new Error('El identificador del pictograma debe ser un entero positivo.');
	}
	if (typeof pictograma.url !== 'string' || !pictograma.url.trim()) {
		throw new Error('La dirección del pictograma es obligatoria.');
	}
	if (typeof pictograma.palabra !== 'string') {
		throw new Error('La palabra del pictograma debe ser texto.');
	}
	if (!Number.isFinite(capaInicial)) {
		throw new Error('La capa inicial del pictograma debe ser un número válido.');
	}
	if (typeof conPalabra !== 'boolean') {
		throw new Error('La opción para incluir palabra debe ser booleana.');
	}

	const palabraLimpia = pictograma.palabra.trim();
	if (conPalabra && palabraLimpia.length === 0) {
		throw new Error('La palabra del pictograma es obligatoria.');
	}

	const imagen: ElementoEditor = {
		...crearImagen(
			pictograma.url.trim(),
			TAMANO_PICTOGRAMA,
			TAMANO_PICTOGRAMA,
			50,
			50,
			capaInicial
		),
		pictogram: pictograma.id
	};

	if (!conPalabra) {
		return [imagen];
	}

	const grupo = generarId();
	const texto: ElementoEditor = {
		...crearTexto(capaInicial + 1, {
			content: palabraLimpia,
			x: 50,
			y: 50 + TAMANO_PICTOGRAMA + SEPARACION_PALABRA_PICTOGRAMA,
			width: TAMANO_PICTOGRAMA,
			height: ALTO_PALABRA_PICTOGRAMA,
			fontSize: 16,
			fontFamily: 'Arial',
			color: '#000000',
			textAlign: 'center'
		}),
		group: grupo
	};

	return [{ ...imagen, group: grupo }, texto];
}

export function duplicar(
	elementos: readonly ElementoEditor[],
	capaInicial: number,
	desplazamiento: number = 10
): ElementoEditor[] {
	if (!Array.isArray(elementos)) {
		throw new Error('Los elementos a duplicar deben ser un arreglo.');
	}
	if (!Number.isFinite(capaInicial)) {
		throw new Error('La capa inicial para duplicar debe ser un número válido.');
	}
	if (!Number.isFinite(desplazamiento)) {
		throw new Error('El desplazamiento al duplicar debe ser un número válido.');
	}
	return elementos.map((elemento, indice) => ({
		...elemento,
		id: generarId(),
		x: elemento.x + desplazamiento,
		y: elemento.y + desplazamiento,
		z: capaInicial + indice
	}));
}
