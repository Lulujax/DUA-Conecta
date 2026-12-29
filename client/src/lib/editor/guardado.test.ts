import { beforeEach, describe, expect, it, vi } from 'vitest';

const { get, post, put } = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), put: vi.fn() }));
vi.mock('$lib/api', () => ({ api: { get, post, put } }));

import { apiService } from './apiService';
import { editorStore } from './editor.store.svelte';

const TEXTO = { id: 1, type: 'text', x: 10, y: 10, width: 100, height: 20, z: 1, content: 'Hola' };

describe('guardado y selección', () => {
	beforeEach(() => {
		post.mockReset();
		put.mockReset();
		editorStore.init([TEXTO, { ...TEXTO, id: 2, y: 80 }], null, 'Prueba');
	});

	it('guarda una actividad nueva y después la actualiza', async () => {
		post.mockResolvedValue({ status: 200, activityId: 9 });
		put.mockResolvedValue({ status: 200 });
		expect(await apiService.saveChanges('5')).toBe(true);
		expect(editorStore.currentActivityId).toBe(9);
		expect(editorStore.hasUnsavedChanges).toBe(false);
		await apiService.saveChanges('5');
		expect(put.mock.calls[0][0]).toBe('/api/activities/9');
	});

	it('mantiene pendiente lo que cambió mientras se guardaba', async () => {
		post.mockImplementation(async () => {
			editorStore.updateElement(1, { content: 'Cambio tardío' }, true);
			return { status: 200, activityId: 9 };
		});
		await apiService.saveChanges('5');
		expect(editorStore.hasUnsavedChanges).toBe(true);
	});

	it('si el servidor falla no marca la actividad como guardada', async () => {
		post.mockResolvedValue({ error: 'Falla', status: 500 });
		editorStore.updateActivityName('Otro nombre');
		expect(await apiService.saveChanges('5')).toBe(false);
		expect(editorStore.hasUnsavedChanges).toBe(true);
		expect(editorStore.currentActivityId).toBeNull();
	});

	it('mueve juntos los elementos seleccionados y lo deshace de una vez', () => {
		editorStore.selectElement(1);
		editorStore.selectElement(2, true);
		editorStore.startMove();
		editorStore.moveBy(5, 7);
		editorStore.moveBy(20, 30);
		editorStore.endMove();
		expect(editorStore.elements.map(({ x, y }) => [x, y])).toEqual([[30, 40], [30, 110]]);
		editorStore.undo();
		expect(editorStore.elements.map(({ x, y }) => [x, y])).toEqual([[10, 10], [10, 80]]);
	});
});
