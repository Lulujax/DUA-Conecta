import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('$app/environment', () => ({ browser: true }));
vi.mock('$env/static/public', () => ({ PUBLIC_API_URL: 'http://api.prueba' }));

import { necesitaCredito } from './creditoPictogramas';
import { editorStore } from './editor.store.svelte';
import { RECORTE_COMPLETO } from './recorte';
import type { ElementoEditor } from './tipos';

const FOTO_BASE: ElementoEditor = {
	id: 10,
	type: 'image',
	url: '/foto.png',
	x: 100,
	y: 200,
	width: 400,
	height: 300,
	z: 1,
	rotation: 0,
	flipX: false
};

const TEXTO_BASE: ElementoEditor = {
	id: 20,
	type: 'text',
	content: 'Hola',
	x: 40,
	y: 40,
	width: 120,
	height: 30,
	z: 2
};

describe('editorStore pictogramas y recorte', () => {
	beforeEach(() => {
		editorStore.init([FOTO_BASE, TEXTO_BASE], null, 'Actividad de prueba');
	});

	it('agrega pictograma con palabra agrupado, activa crédito y se deshace en un paso', () => {
		const agregado = editorStore.addPictogram(
			{
				id: 2349,
				palabra: 'comer',
				url: 'https://static.arasaac.org/pictograms/2349/2349_500.png'
			},
			true
		);

		expect(agregado).toBe(true);
		expect(editorStore.elements).toHaveLength(4);
		expect(editorStore.selectedIds).toHaveLength(2);
		expect(editorStore.isGrouped).toBe(true);
		expect(necesitaCredito(editorStore.elements)).toBe(true);

		const imagen = editorStore.elements.find((el) => el.pictogram === 2349);
		expect(imagen).toMatchObject({ width: 120, height: 120, pictogram: 2349 });

		editorStore.undo();
		expect(editorStore.elements).toHaveLength(2);
		expect(necesitaCredito(editorStore.elements)).toBe(false);
	});

	it('agrega pictograma sin palabra como un solo elemento y rechaza datos inválidos sin cambiar la hoja', () => {
		const agregado = editorStore.addPictogram(
			{
				id: 500,
				palabra: 'agua',
				url: 'https://static.arasaac.org/pictograms/500/500_500.png'
			},
			false
		);

		expect(agregado).toBe(true);
		expect(editorStore.elements).toHaveLength(3);
		expect(editorStore.selectedIds).toHaveLength(1);
		expect(editorStore.isGrouped).toBe(false);

		const rechazado = editorStore.addPictogram({ id: -1, palabra: 'malo', url: '' }, true);
		expect(rechazado).toBe(false);
		expect(editorStore.elements).toHaveLength(3);
	});

	it('inicia recorte solo en imagen sin bloquear y aplica con un solo paso de deshacer', () => {
		editorStore.selectElement(20);
		expect(editorStore.startCrop()).toBe(false);

		editorStore.selectElement(10);
		editorStore.toggleLock();
		expect(editorStore.startCrop()).toBe(false);

		editorStore.init([FOTO_BASE, TEXTO_BASE], null, 'Actividad de prueba');
		editorStore.selectElement(10);

		expect(editorStore.startCrop()).toBe(true);
		expect(editorStore.croppingId).toBe(10);
		expect(editorStore.draftCrop).toEqual(RECORTE_COMPLETO);

		editorStore.updateDraftCrop({ x: 0.1, y: 0.1, width: 0.8, height: 0.8 });
		editorStore.updateDraftCrop({ x: 0.25, y: 0.1, width: 0.5, height: 0.5 });
		expect(editorStore.elements[0].crop).toBeUndefined();
		expect(editorStore.canUndo).toBe(false);

		const anchoAntes = editorStore.elements[0].width;
		expect(editorStore.confirmCrop()).toBe(true);
		expect(editorStore.croppingId).toBeNull();
		expect(editorStore.draftCrop).toBeNull();
		expect(editorStore.canUndo).toBe(true);

		const recortada = editorStore.elements.find((el) => el.id === 10);
		expect(recortada?.crop).toEqual({ x: 0.25, y: 0.1, width: 0.5, height: 0.5 });
		expect(recortada?.x).toBeCloseTo(200, 5);
		expect(recortada?.y).toBeCloseTo(230, 5);
		expect(recortada?.width).toBeCloseTo(200, 5);
		expect(recortada?.height).toBeCloseTo(150, 5);

		editorStore.undo();
		const restaurada = editorStore.elements.find((el) => el.id === 10);
		expect(restaurada?.crop).toBeUndefined();
		expect(restaurada?.width).toBe(anchoAntes);
		expect(restaurada?.x).toBe(100);
		expect(restaurada?.y).toBe(200);
		expect(editorStore.canUndo).toBe(false);
	});

	it('cancela el recorte con Escape sin borrar ni modificar la imagen y bloquea borrado durante recorte', () => {
		editorStore.selectElement(10);
		editorStore.startCrop();
		editorStore.updateDraftCrop({ x: 0.2, y: 0.2, width: 0.5, height: 0.5 });

		expect(editorStore.runShortcut({ key: 'Delete' })).toBe(false);
		expect(editorStore.elements).toHaveLength(2);

		expect(editorStore.runShortcut({ key: 'Escape' })).toBe(true);
		expect(editorStore.croppingId).toBeNull();
		expect(editorStore.draftCrop).toBeNull();
		expect(editorStore.selectedIds).toEqual([10]);
		expect(editorStore.elements[0].crop).toBeUndefined();
	});

	it('quita el recorte recuperando tamaño y posición originales incluso con rotación y volteo', () => {
		const girada: ElementoEditor = {
			...FOTO_BASE,
			rotation: 90,
			flipX: true
		};
		editorStore.init([girada], null, 'Girada');
		editorStore.selectElement(10);
		editorStore.startCrop();
		editorStore.updateDraftCrop({ x: 0.2, y: 0.1, width: 0.5, height: 0.6 });
		editorStore.confirmCrop();

		const recortada = editorStore.elements[0];
		expect(recortada.crop).toEqual({ x: 0.2, y: 0.1, width: 0.5, height: 0.6 });

		editorStore.startCrop(10);
		expect(editorStore.resetCrop()).toBe(true);
		expect(editorStore.croppingId).toBeNull();

		const completa = editorStore.elements[0];
		expect(completa.crop).toBeUndefined();
		expect(completa.x).toBeCloseTo(girada.x, 5);
		expect(completa.y).toBeCloseTo(girada.y, 5);
		expect(completa.width).toBeCloseTo(girada.width, 5);
		expect(completa.height).toBeCloseTo(girada.height, 5);

		editorStore.undo();
		expect(editorStore.elements[0].crop).toEqual({ x: 0.2, y: 0.1, width: 0.5, height: 0.6 });
	});

	it('valida precondiciones en los métodos de recorte', () => {
		expect(() => editorStore.startCrop(Number.NaN)).toThrow(/identificador/i);
		expect(() => editorStore.applyCrop(Number.NaN, RECORTE_COMPLETO)).toThrow(/identificador/i);
		expect(() => editorStore.applyCrop(999, RECORTE_COMPLETO)).toThrow(/encontró/i);
		expect(() => editorStore.applyCrop(20, RECORTE_COMPLETO)).toThrow(/imágenes/i);

		editorStore.selectElement(10);
		editorStore.startCrop();
		expect(() =>
			editorStore.updateDraftCrop({ x: Number.NaN, y: 0, width: 0.5, height: 0.5 })
		).toThrow(/finitas/i);
	});
});
