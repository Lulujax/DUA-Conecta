import type { TipoForma } from './tipos';

export const FORMAS_VALIDAS: ReadonlySet<TipoForma> = new Set<TipoForma>([
	'rectangle',
	'rounded',
	'circle',
	'ellipse',
	'triangle',
	'diamond',
	'star',
	'heart',
	'bubble',
	'line',
	'dashed',
	'arrow'
]);

export const FORMAS_CON_RELLENO: ReadonlySet<TipoForma> = new Set<TipoForma>([
	'rectangle',
	'rounded',
	'circle',
	'ellipse',
	'triangle',
	'diamond',
	'star',
	'heart',
	'bubble'
]);
