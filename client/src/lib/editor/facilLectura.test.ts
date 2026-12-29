import { describe, expect, it } from 'vitest';
import { crearSopa } from './sopaLetras';
import { aplicarFacilLectura } from './facilLectura';
import { ALTO_HOJA, type ElementoEditor } from './tipos';

type ElementoConCursiva = ElementoEditor & {
	fontStyle?: string;
	isItalic?: boolean;
};

function textoPrueba(parcial: Partial<ElementoConCursiva> = {}): ElementoConCursiva {
	return {
		id: 1,
		type: 'text',
		x: 40,
		y: 100,
		width: 400,
		height: 24,
		z: 1,
		content: 'Lee con atención.',
		fontSize: 12,
		fontFamily: 'Georgia',
		color: '#334455',
		textAlign: 'justify',
		lineHeight: 1.2,
		...parcial
	};
}

describe('facilLectura', () => {
	it('aplica Arial, mínimo 18, interlineado 1.5, left en lugar de justify y quita cursiva sin tocar colores ni mutar', () => {
		const original = textoPrueba({
			id: 1,
			content: '<b>Lee</b> <i>esta</i> <em class="suave">instrucción</em>.',
			fontStyle: 'italic',
			isItalic: true,
			color: '#1a2b3c'
		});
		const grande = textoPrueba({
			id: 2,
			y: 220,
			fontSize: 26,
			fontFamily: 'Times New Roman',
			textAlign: 'center',
			lineHeight: 1.3
		});
		const forma: ElementoEditor = {
			id: 3,
			type: 'shape',
			shapeType: 'rectangle',
			x: 40,
			y: 320,
			width: 100,
			height: 60,
			z: 3,
			stroke: '#000000',
			fill: '#ffeedd'
		};

		const entrada: readonly ElementoEditor[] = [original, grande, forma];
		const copiaAntes = JSON.stringify(entrada);

		const resultado = aplicarFacilLectura(entrada, () => 28);

		expect(JSON.stringify(entrada)).toBe(copiaAntes);
		expect(resultado.cambiados).toBe(2);
		expect(resultado.porRevisar).toBe(0);

		const primero = resultado.elementos[0] as ElementoConCursiva;
		expect(primero.fontFamily).toBe('Arial');
		expect(primero.fontSize).toBe(18);
		expect(primero.lineHeight).toBe(1.5);
		expect(primero.textAlign).toBe('left');
		expect(primero.color).toBe('#1a2b3c');
		expect(primero.content).toBe('<b>Lee</b> esta instrucción.');
		expect(primero.fontStyle).toBeUndefined();
		expect(primero.isItalic).toBeUndefined();

		const segundo = resultado.elementos[1];
		expect(segundo.fontFamily).toBe('Arial');
		expect(segundo.fontSize).toBe(26);
		expect(segundo.textAlign).toBe('center');
		expect(segundo.lineHeight).toBe(1.5);

		expect(resultado.elementos[2]).toEqual(forma);
	});

	it('ignora bloqueados, textos vacíos y textos con solo guiones bajos', () => {
		const bloqueado = textoPrueba({ id: 1, locked: true, y: 50 });
		const vacio = textoPrueba({ id: 2, content: '   ', y: 120 });
		const guiones = textoPrueba({ id: 3, content: '<b>_______</b>', y: 190 });
		const dibujo: ElementoEditor = {
			id: 4,
			type: 'drawing',
			x: 40,
			y: 260,
			width: 80,
			height: 40,
			z: 4,
			points: [0, 0, 1, 1]
		};

		const resultado = aplicarFacilLectura([bloqueado, vacio, guiones, dibujo]);
		expect(resultado.cambiados).toBe(0);
		expect(resultado.porRevisar).toBe(0);
		expect(resultado.elementos[0]).toEqual(bloqueado);
		expect(resultado.elementos[1]).toEqual(vacio);
		expect(resultado.elementos[2]).toEqual(guiones);
		expect(resultado.elementos[3]).toEqual(dibujo);
	});

	it('no hace cambios si la hoja ya cumple las reglas de lectura fácil', () => {
		const listo = textoPrueba({
			id: 1,
			fontFamily: 'Arial',
			fontSize: 18,
			lineHeight: 1.5,
			textAlign: 'left',
			content: 'Texto claro y sencillo.'
		});

		const resultado = aplicarFacilLectura([listo]);
		expect(resultado.cambiados).toBe(0);
		expect(resultado.porRevisar).toBe(0);
	});

	it('baja los elementos de abajo y mueve grupos completos juntos cuando cabe en la hoja', () => {
		const arriba = textoPrueba({ id: 1, x: 40, y: 100, width: 300, height: 24 });
		const cajaGrupo: ElementoEditor = {
			id: 2,
			type: 'shape',
			shapeType: 'rectangle',
			x: 40,
			y: 140,
			width: 300,
			height: 80,
			z: 2,
			group: 77
		};
		const etiquetaGrupo = textoPrueba({
			id: 3,
			x: 50,
			y: 160,
			width: 200,
			height: 24,
			z: 3,
			fontFamily: 'Arial',
			fontSize: 18,
			lineHeight: 1.5,
			textAlign: 'left',
			group: 77
		});
		const abajoSuelto: ElementoEditor = {
			id: 4,
			type: 'shape',
			shapeType: 'circle',
			x: 40,
			y: 230,
			width: 50,
			height: 50,
			z: 4
		};

		const resultado = aplicarFacilLectura([arriba, cajaGrupo, etiquetaGrupo, abajoSuelto], (el) =>
			el.id === 1 ? 80 : el.height
		);

		expect(resultado.cambiados).toBe(1);
		expect(resultado.porRevisar).toBe(0);

		const cajaMovida = resultado.elementos.find((el) => el.id === 2)!;
		const etiquetaMovida = resultado.elementos.find((el) => el.id === 3)!;
		const sueltoMovido = resultado.elementos.find((el) => el.id === 4)!;

		expect(cajaMovida.y).toBeGreaterThanOrEqual(180);
		expect(etiquetaMovida.y - cajaMovida.y).toBe(etiquetaGrupo.y - cajaGrupo.y);
		expect(sueltoMovido.y).toBeGreaterThanOrEqual(cajaMovida.y + cajaMovida.height);
		expect(sueltoMovido.y + sueltoMovido.height).toBeLessThanOrEqual(ALTO_HOJA);
	});

	it('no baja elementos si no caben en la hoja y los cuenta en porRevisar', () => {
		const arriba = textoPrueba({ id: 1, x: 40, y: 860, width: 300, height: 24 });
		const abajo: ElementoEditor = {
			id: 2,
			type: 'shape',
			shapeType: 'rectangle',
			x: 40,
			y: 900,
			width: 300,
			height: 80,
			z: 2
		};

		const resultado = aplicarFacilLectura([arriba, abajo], () => 90);

		expect(resultado.cambiados).toBe(1);
		expect(resultado.porRevisar).toBe(1);
		expect(resultado.elementos[1].y).toBe(900);
	});

	it('cuenta en porRevisar si el elemento de abajo está bloqueado y no lo mueve', () => {
		const arriba = textoPrueba({ id: 1, x: 40, y: 100, width: 300, height: 24 });
		const abajoBloqueado: ElementoEditor = {
			id: 2,
			type: 'shape',
			shapeType: 'rectangle',
			x: 40,
			y: 130,
			width: 300,
			height: 60,
			z: 2,
			locked: true
		};

		const resultado = aplicarFacilLectura([arriba, abajoBloqueado], () => 70);

		expect(resultado.cambiados).toBe(1);
		expect(resultado.porRevisar).toBe(1);
		expect(resultado.elementos[1].y).toBe(130);
	});

	it('valida las precondiciones de entrada', () => {
		expect(() => aplicarFacilLectura(null as unknown as ElementoEditor[])).toThrow(/arreglo/i);
		expect(() =>
			aplicarFacilLectura([], 'invalida' as unknown as (e: ElementoEditor) => number)
		).toThrow(/función/i);
	});

	it('no toca la letra pareja de una sopa de letras', () => {
		const sopa = crearSopa(['gato', 'perro', 'loro'], { diagonales: false }, 1);
		const filas = sopa.filter(({ fontFamily }) => fontFamily === 'Courier New');
		const { elementos } = aplicarFacilLectura(filas);
		expect(filas.length).toBeGreaterThan(0);
		expect(elementos.map(({ fontFamily, fontSize }) => [fontFamily, fontSize])).toEqual(
			filas.map(({ fontFamily, fontSize }) => [fontFamily, fontSize])
		);
	});

	it('no agranda una palabra hasta partirla y avisa que quedó pequeña', () => {
		const etiqueta: ElementoEditor = { id: 90, type: 'text', content: 'Nombre:', x: 40, y: 40, width: 70, height: 20, z: 1, fontSize: 14, fontFamily: 'Arial', lineHeight: 1.5 };
		const resultado = aplicarFacilLectura([etiqueta]);
		expect(resultado.elementos[0].fontSize).toBe(14);
		expect(resultado).toMatchObject({ cambiados: 0, porRevisar: 1 });
	});

	it('agranda hasta donde cabe la palabra más larga', () => {
		const etiqueta: ElementoEditor = { id: 91, type: 'text', content: 'Rectángulo', x: 40, y: 40, width: 108, height: 20, z: 1, fontSize: 12, fontFamily: 'Arial' };
		expect(aplicarFacilLectura([etiqueta]).elementos[0].fontSize).toBe(16);
	});
});
