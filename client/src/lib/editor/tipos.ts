export const ANCHO_HOJA = 700;
export const ALTO_HOJA = 990;
export const TAMANO_MINIMO = 10;
export const RECORTE_MINIMO = 0.05;
export const MAXIMO_HISTORIAL = 50;

export type TipoElemento = 'text' | 'image' | 'shape' | 'drawing';
export type TipoForma =
	| 'rectangle'
	| 'rounded'
	| 'circle'
	| 'ellipse'
	| 'triangle'
	| 'diamond'
	| 'star'
	| 'heart'
	| 'bubble'
	| 'line'
	| 'dashed'
	| 'arrow';
export type Alineacion = 'left' | 'center' | 'right' | 'justify';
export type Esquina = 'tl' | 'tr' | 'bl' | 'br' | 't' | 'r' | 'b' | 'l';

export interface Recorte {
	x: number;
	y: number;
	width: number;
	height: number;
}

export interface ElementoEditor {
	id: number;
	type: TipoElemento;
	x: number;
	y: number;
	width: number;
	height: number;
	z: number;
	rotation?: number;
	content?: string;
	fontSize?: number;
	fontFamily?: string;
	color?: string;
	textAlign?: Alineacion;
	lineHeight?: number;
	url?: string;
	opacity?: number;
	flipX?: boolean;
	shapeType?: TipoForma;
	stroke?: string;
	fill?: string | null;
	strokeWidth?: number;
	points?: number[];
	locked?: boolean;
	group?: number;
	pictogram?: number;
	crop?: Recorte;
}
