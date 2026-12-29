import { beforeEach, describe, expect, it } from 'vitest';
import { editorStore } from './editor.store.svelte';
import { herramienta } from './herramienta.svelte';
import { vista } from './vista.svelte';

const CAJA = { type: 'shape', shapeType: 'rectangle', width: 80, height: 60, y: 200 };
const LAPIZ = { color: '#000000', grosor: 4, opacidad: 1 };

const posicion = (id: number) => {
	const elemento = editorStore.elements.find((candidato) => candidato.id === id);
	return elemento && [elemento.x, elemento.y];
};

describe('trabajo sobre la hoja', () => {
	beforeEach(() => {
		editorStore.init([{ ...CAJA, id: 1, x: 40 }, { ...CAJA, id: 2, x: 300 }, { ...CAJA, id: 3, x: 520 }], null, 'Prueba');
	});

	it('un elemento bloqueado no se mueve, no cambia y no se borra hasta desbloquearlo', () => {
		editorStore.selectElement(1);
		editorStore.toggleLock();
		editorStore.nudgeSelected(10, 0);
		editorStore.updateSelectedElement({ stroke: '#ff0000' });
		editorStore.align('derecha');
		editorStore.deleteSelected();
		expect(posicion(1)).toEqual([40, 200]);
		expect(editorStore.elements[0].stroke).toBeUndefined();
		editorStore.toggleLock();
		editorStore.deleteSelected();
		expect(posicion(1)).toBeUndefined();
	});

	it('al tocar uno del grupo se mueve el grupo, y su copia queda aparte', () => {
		editorStore.selectElement(1);
		editorStore.selectElement(2, true);
		editorStore.group();
		editorStore.selectElement(2);
		expect(editorStore.selectedIds).toEqual([1, 2]);
		editorStore.nudgeSelected(0, 5);
		expect([posicion(1), posicion(2), posicion(3)]).toEqual([[40, 205], [300, 205], [520, 200]]);
		editorStore.duplicateSelectedElement();
		expect(editorStore.selectedIds).toHaveLength(2);
		expect(editorStore.selectedIds).not.toContain(1);
	});

	it('se pega a la guía solo cuando se le pide', () => {
		editorStore.selectElement(1);
		editorStore.startMove();
		editorStore.moveBy(258, 90, true);
		expect(posicion(1)?.[0]).toBe(300);
		expect(editorStore.guias.vertical).not.toBeNull();
		editorStore.moveBy(258, 90);
		expect(posicion(1)?.[0]).toBe(298);
		editorStore.endMove();
		expect(editorStore.guias.vertical).toBeNull();
	});

	it('dibuja, borra solo trazos y lo deshace de una vez', () => {
		editorStore.addDrawing([{ x: 50, y: 230 }, { x: 110, y: 230 }], LAPIZ);
		expect(editorStore.elements).toHaveLength(4);
		editorStore.eraseAt({ x: 80, y: 231 }, 6);
		editorStore.endErase();
		expect(editorStore.elements.map(({ id }) => id)).toEqual([1, 2, 3]);
		editorStore.undo();
		expect(editorStore.elements).toHaveLength(4);
	});

	it('el recuadro selecciona lo que toca y Ctrl+A selecciona todo', () => {
		editorStore.selectInZone({ x: 0, y: 190, width: 350, height: 40 });
		expect(editorStore.selectedIds).toEqual([1, 2]);
		editorStore.runShortcut({ key: 'a', ctrlKey: true });
		expect(editorStore.selectedIds).toEqual([1, 2, 3]);
	});

	it('agrega un bloque seleccionado y rechaza una tabla enorme sin tocar la hoja', () => {
		editorStore.addBlock('tabla', { filas: 2, columnas: 2 });
		expect(editorStore.isGrouped).toBe(true);
		const cantidad = editorStore.elements.length;
		editorStore.addBlock('tabla', { filas: 50, columnas: 2 });
		expect(editorStore.elements).toHaveLength(cantidad);
	});
});

describe('herramienta y vista', () => {
	it('el lápiz y el marcador recuerdan su propio color y grosor', () => {
		herramienta.elegir('marcador');
		herramienta.elegirColor('#1d70d6');
		herramienta.elegirGrosor(30);
		herramienta.elegir('lapiz');
		expect([herramienta.color, herramienta.opacidad]).toEqual(['#000000', 1]);
		herramienta.elegir('marcador');
		expect([herramienta.color, herramienta.grosor]).toEqual(['#1d70d6', 30]);
		expect(herramienta.opacidad).toBeLessThan(1);
		herramienta.elegir('seleccionar');
		expect(herramienta.estaDibujando).toBe(false);
	});

	it('rechaza colores y grosores inválidos', () => {
		expect(() => herramienta.elegirColor('rojo')).toThrow('color');
		expect(() => herramienta.elegirGrosor(0)).toThrow('grosor');
	});

	it('acerca por niveles y vuelve a ajustarse', () => {
		vista.escalaAjustada = 0.9;
		vista.cambiar('acercar');
		expect(vista.escala).toBe(1);
		vista.ajustar();
		expect(vista.escala).toBe(0.9);
	});
});
