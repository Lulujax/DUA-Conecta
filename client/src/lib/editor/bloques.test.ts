import { describe, expect, it } from 'vitest';
import { crearBloque, type TipoBloque } from './bloques';
import { ALTO_HOJA, ANCHO_HOJA } from './tipos';

const TODOS_LOS_BLOQUES: readonly TipoBloque[] = [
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
];

function textoSinEtiquetas(html: string): string {
	return html.replace(/<[^>]+>/g, '');
}

describe('bloques', () => {
	it('crea todos los tipos dentro de la hoja con un solo grupo, ids únicos y capas consecutivas', () => {
		for (const tipo of TODOS_LOS_BLOQUES) {
			const elementos = crearBloque(tipo, 10);
			expect(elementos.length).toBeGreaterThan(0);

			const ids = new Set(elementos.map((el) => el.id));
			expect(ids.size).toBe(elementos.length);

			const grupos = new Set(elementos.map((el) => el.group));
			expect(grupos.size).toBe(1);
			const [grupo] = Array.from(grupos);
			expect(Number.isFinite(grupo)).toBe(true);

			elementos.forEach((el, indice) => {
				expect(el.z).toBe(10 + indice);
				expect(el.x).toBeGreaterThanOrEqual(40);
				expect(el.x + el.width).toBeLessThanOrEqual(ANCHO_HOJA - 40);
				expect(el.y).toBeGreaterThanOrEqual(0);
				expect(el.y + el.height).toBeLessThanOrEqual(ALTO_HOJA);

				if (el.type === 'text') {
					expect(el.fontFamily).toBe('Arial');
					const plano = textoSinEtiquetas(el.content ?? '');
					const factor = ((el.fontSize ?? 16) / 16) * 8.5;
					expect(plano.length * factor).toBeLessThanOrEqual(el.width);
				}
			});

			const yMinimo = Math.min(...elementos.map((el) => el.y));
			if (tipo === 'datos') {
				expect(yMinimo).toBe(40);
			} else if (tipo === 'ficha') {
				expect(yMinimo).toBe(950);
			} else {
				expect(yMinimo).toBe(200);
			}
		}
	});

	it('genera estructura correcta para tabla, cuadrícula, caligrafía, recta, operación y ficha', () => {
		const tablaCompleta = crearBloque('tabla', 1);
		const tablaDefecto = tablaCompleta.filter(({ type }) => type === 'shape');
		expect(tablaCompleta.filter(({ type, content }) => type === 'text' && content === '')).toHaveLength(9);
		expect(tablaDefecto).toHaveLength(9);
		expect(tablaDefecto.every((el) => el.shapeType === 'rectangle' && el.fill === null && el.strokeWidth === 2)).toBe(true);
		const anchoTabla =
			Math.max(...tablaDefecto.map((el) => el.x + el.width)) -
			Math.min(...tablaDefecto.map((el) => el.x));
		expect(anchoTabla).toBeCloseTo(620, 5);
		expect(tablaDefecto[0].height).toBe(44);
		expect(tablaDefecto[1].x).toBeCloseTo(tablaDefecto[0].x + tablaDefecto[0].width - 2, 5);

		const tablaLimite = crearBloque('tabla', 1, { filas: 12, columnas: 8 }).filter(({ type }) => type === 'shape');
		expect(tablaLimite).toHaveLength(96);
		expect(Math.max(...tablaLimite.map((el) => el.x + el.width))).toBe(660);
		expect(Math.max(...tablaLimite.map((el) => el.y + el.height))).toBeLessThanOrEqual(ALTO_HOJA);

		const cuadricula = crearBloque('cuadricula', 1);
		expect(cuadricula).toHaveLength(100);
		const minX = Math.min(...cuadricula.map((el) => el.x));
		const maxX = Math.max(...cuadricula.map((el) => el.x + el.width));
		expect((minX + maxX) / 2).toBe(ANCHO_HOJA / 2);

		const caligrafia = crearBloque('caligrafia', 1);
		expect(caligrafia).toHaveLength(12);
		expect(caligrafia.filter((el) => el.shapeType === 'dashed' && el.stroke === '#999999')).toHaveLength(4);

		const recta = crearBloque('recta', 1);
		const numeros = recta.filter((el) => el.type === 'text').map((el) => el.content);
		expect(numeros).toEqual(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10']);

		const operacion = crearBloque('operacion', 1);
		const signo = operacion.find((el) => el.content === '+')!;
		const segundoNumero = operacion.find((el) => el.content === '15')!;
		expect(signo.x + signo.width).toBeLessThanOrEqual(segundoNumero.x);

		const ficha = crearBloque('ficha', 1);
		expect(ficha[0].content).toBe('<b>¡Gana tu ficha aquí!</b>');
		expect(ficha[0].y).toBe(950);
	});

	it('valida medidas de tabla, tipo de bloque y capa inicial', () => {
		const mensajeTabla = 'La tabla puede tener de 1 a 12 filas y de 1 a 8 columnas.';
		expect(() => crearBloque('tabla', 1, { filas: 0, columnas: 3 })).toThrow(mensajeTabla);
		expect(() => crearBloque('tabla', 1, { filas: 13, columnas: 3 })).toThrow(mensajeTabla);
		expect(() => crearBloque('tabla', 1, { filas: 3, columnas: 0 })).toThrow(mensajeTabla);
		expect(() => crearBloque('tabla', 1, { filas: 3, columnas: 9 })).toThrow(mensajeTabla);
		expect(() => crearBloque('tabla', 1, { filas: 2.5, columnas: 3 })).toThrow(mensajeTabla);
		expect(() => crearBloque('invalido' as TipoBloque, 1)).toThrow(/bloque/i);
		expect(() => crearBloque('datos', Number.NaN)).toThrow(/capa/i);
	});
});
