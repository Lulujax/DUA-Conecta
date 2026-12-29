import type { TipoForma } from '$lib/editor/tipos';

export const NOMBRES_FORMAS: Record<TipoForma, string> = {
	rectangle: 'Caja',
	rounded: 'Caja redondeada',
	circle: 'Círculo',
	ellipse: 'Óvalo',
	triangle: 'Triángulo',
	diamond: 'Rombo',
	star: 'Estrella',
	heart: 'Corazón',
	bubble: 'Globo de diálogo',
	line: 'Línea',
	dashed: 'Línea punteada',
	arrow: 'Flecha'
};

export const FORMAS = Object.entries(NOMBRES_FORMAS) as [TipoForma, string][];
