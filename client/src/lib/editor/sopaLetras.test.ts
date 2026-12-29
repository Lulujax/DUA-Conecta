import { describe, expect, it } from 'vitest';
import { crearSopa, generarSopa } from './sopaLetras';
import { ALTO_HOJA, ANCHO_HOJA } from './tipos';

function crearAzarDeterminista(semillaInicial: number): () => number {
	let estado = semillaInicial >>> 0;
	return () => {
		estado = (1664525 * estado + 1013904223) >>> 0;
		return estado / 0x100000000;
	};
}

function buscarEnCuadricula(
	cuadricula: readonly (readonly string[])[],
	palabra: string,
	diagonales: boolean
): boolean {
	const lado = cuadricula.length;
	const direcciones = diagonales
		? [
				[0, 1],
				[1, 0],
				[1, 1]
			]
		: [
				[0, 1],
				[1, 0]
			];

	for (const [df, dc] of direcciones) {
		for (let f = 0; f < lado; f++) {
			for (let c = 0; c < lado; c++) {
				const fFin = f + (palabra.length - 1) * df;
				const cFin = c + (palabra.length - 1) * dc;
				if (fFin >= lado || cFin >= lado) {
					continue;
				}
				let coincide = true;
				for (let i = 0; i < palabra.length; i++) {
					if (cuadricula[f + i * df][c + i * dc] !== palabra[i]) {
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

describe('sopaLetras', () => {
	it('genera una cuadrícula con mayúsculas, sin tildes ni diéresis pero conservando la Ñ', () => {
		const resultado = generarSopa(['árbol', 'niño', 'pingüino', 'cañón'], {
			diagonales: false,
			azar: crearAzarDeterminista(42)
		});

		expect(resultado.palabras).toEqual(['ARBOL', 'NIÑO', 'PINGUINO', 'CAÑON']);
		expect(resultado.cuadricula.length).toBeGreaterThanOrEqual(8);
		expect(resultado.cuadricula.length).toBeLessThanOrEqual(14);

		for (const fila of resultado.cuadricula) {
			expect(fila).toHaveLength(resultado.cuadricula.length);
			for (const letra of fila) {
				expect(letra).toMatch(/^[A-ZÑ]$/);
			}
		}

		for (const palabra of resultado.palabras) {
			expect(buscarEnCuadricula(resultado.cuadricula, palabra, false)).toBe(true);
		}
	});

	it('amplía el lado hasta 14 cuando hay palabras largas o muchas palabras', () => {
		const palabras = [
			'aprendizaje',
			'matematicas',
			'biblioteca',
			'compañeros',
			'diccionario',
			'escritura',
			'fotografia',
			'geografia',
			'herramienta',
			'imaginacion'
		];
		const resultado = generarSopa(palabras, {
			diagonales: true,
			azar: crearAzarDeterminista(7)
		});

		expect(resultado.cuadricula.length).toBeGreaterThanOrEqual(11);
		expect(resultado.cuadricula.length).toBeLessThanOrEqual(14);
		for (const palabra of resultado.palabras) {
			expect(buscarEnCuadricula(resultado.cuadricula, palabra, true)).toBe(true);
		}
	});

	it('funciona incluso con una función de azar constante', () => {
		const resultado = generarSopa(['casa', 'perro', 'gato'], {
			diagonales: false,
			azar: () => 0
		});
		expect(resultado.cuadricula).toHaveLength(8);
		for (const palabra of resultado.palabras) {
			expect(buscarEnCuadricula(resultado.cuadricula, palabra, false)).toBe(true);
		}
	});

	it('rechaza entradas fuera de rango, vacías, con caracteres inválidos o repetidas', () => {
		expect(() => generarSopa(['sol', 'mar'], { diagonales: false })).toThrow(/entre 3 y 10/i);
		expect(() =>
			generarSopa(['a1', 'b2', 'c3', 'd4', 'e5', 'f6', 'g7', 'h8', 'i9', 'j0', 'k1'], {
				diagonales: false
			})
		).toThrow(/entre 3 y 10/i);
		expect(() => generarSopa(['sol', '   ', 'mar'], { diagonales: false })).toThrow(/vacías/i);
		expect(() => generarSopa(['a', 'sol', 'mar'], { diagonales: false })).toThrow(/entre 2 y 12/i);
		expect(() => generarSopa(['extraordinario', 'sol', 'mar'], { diagonales: false })).toThrow(
			/entre 2 y 12/i
		);
		expect(() => generarSopa(['sol1', 'mar', 'luna'], { diagonales: false })).toThrow(/letras/i);
		expect(() => generarSopa(['árbol', 'ARBOL', 'sol'], { diagonales: false })).toThrow(
			/repetida/i
		);
	});

	it('crea los elementos de la sopa con un texto monoespaciado por fila, marco y lista con tildes debajo', () => {
		const palabras = ['árbol', 'niño', 'pingüino', 'sol'];
		const elementos = crearSopa(
			palabras,
			{ diagonales: false, azar: crearAzarDeterminista(99) },
			15
		);

		const grupos = new Set(elementos.map((el) => el.group));
		expect(grupos.size).toBe(1);

		const ids = new Set(elementos.map((el) => el.id));
		expect(ids.size).toBe(elementos.length);

		elementos.forEach((el, indice) => {
			expect(el.z).toBe(15 + indice);
			expect(el.x).toBeGreaterThanOrEqual(40);
			expect(el.x + el.width).toBeLessThanOrEqual(ANCHO_HOJA - 40);
			expect(el.y).toBeGreaterThanOrEqual(40);
			expect(el.y + el.height).toBeLessThanOrEqual(ALTO_HOJA - 40);
		});

		const marcos = elementos.filter(
			(el) => el.type === 'shape' && el.shapeType === 'rectangle' && el.fill === null
		);
		expect(marcos).toHaveLength(1);
		const marco = marcos[0];

		const filasCuadricula = elementos.filter(
			(el) => el.type === 'text' && el.fontFamily === 'Courier New'
		);
		expect(filasCuadricula.length).toBeGreaterThanOrEqual(8);
		expect(filasCuadricula.length).toBeLessThanOrEqual(14);
		for (const fila of filasCuadricula) {
			expect(fila.x).toBeGreaterThanOrEqual(marco.x);
			expect(fila.x + fila.width).toBeLessThanOrEqual(marco.x + marco.width);
			expect(fila.y).toBeGreaterThanOrEqual(marco.y);
			expect(fila.y + fila.height).toBeLessThanOrEqual(marco.y + marco.height);
			const letras = (fila.content ?? '').split(' ');
			expect(letras).toHaveLength(filasCuadricula.length);
		}

		const textosDebajo = elementos
			.filter((el) => el.type === 'text' && el.y >= marco.y + marco.height)
			.map((el) => el.content);
		expect(textosDebajo).toContain('árbol');
		expect(textosDebajo).toContain('niño');
		expect(textosDebajo).toContain('pingüino');
		expect(textosDebajo).toContain('sol');
	});

	it('rechaza capa inicial no finita en crearSopa', () => {
		expect(() => crearSopa(['sol', 'mar', 'luna'], { diagonales: false }, Number.NaN)).toThrow(
			/capa/i
		);
	});
});
