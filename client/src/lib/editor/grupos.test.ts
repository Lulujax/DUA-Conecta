import { describe, expect, it } from 'vitest';
import { agrupar, comoCopias, conSuGrupo, desagrupar } from './grupos';
import type { ElementoEditor } from './tipos';

function caja(id: number, extra: Partial<ElementoEditor> = {}): ElementoEditor {
	return { id, type: 'shape', shapeType: 'rectangle', x: 0, y: 0, width: 10, height: 10, z: id, ...extra };
}

describe('grupos', () => {
	it('agrupa, encuentra a todo el grupo y lo vuelve a separar', () => {
		const agrupados = agrupar([caja(1), caja(2), caja(3)], [1, 3]);
		expect(conSuGrupo(agrupados, 3)).toEqual([1, 3]);
		expect(conSuGrupo(agrupados, 2)).toEqual([2]);
		expect(conSuGrupo(desagrupar(agrupados, [1, 3]), 1)).toEqual([1]);
	});

	it('las copias forman otro grupo y no quedan bloqueadas', () => {
		const copias = comoCopias([caja(1, { group: 7, locked: true }), caja(2, { group: 7 }), caja(3)]);
		expect(copias[0].group).toBe(copias[1].group);
		expect(copias[0].group).not.toBe(7);
		expect(copias[0].locked).toBeUndefined();
		expect(copias[2].group).toBeUndefined();
	});

	it('rechaza agrupar uno solo y buscar un elemento que no existe', () => {
		expect(() => agrupar([caja(1)], [1])).toThrow('al menos dos');
		expect(() => conSuGrupo([caja(1)], 9)).toThrow('no está en la hoja');
	});
});
