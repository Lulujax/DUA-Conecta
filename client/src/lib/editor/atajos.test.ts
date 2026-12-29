import { describe, expect, it } from 'vitest';
import { resolverAtajo, type EventoTeclado } from './atajos';

describe('atajos', () => {
	it('resuelve deshacer, rehacer, portapapeles, eliminar, soltar y flechas', () => {
		expect(resolverAtajo({ key: 'z', ctrlKey: true })).toEqual({ accion: 'deshacer' });
		expect(resolverAtajo({ key: 'Z', ctrlKey: true, shiftKey: true })).toEqual({ accion: 'rehacer' });
		expect(resolverAtajo({ key: 'y', ctrlKey: true })).toEqual({ accion: 'rehacer' });
		expect(resolverAtajo({ key: 'c', metaKey: true })).toEqual({ accion: 'copiar' });
		expect(resolverAtajo({ key: 'v', ctrlKey: true })).toEqual({ accion: 'pegar' });
		expect(resolverAtajo({ key: 'd', ctrlKey: true })).toEqual({ accion: 'duplicar' });
		expect(resolverAtajo({ key: 'Delete' })).toEqual({ accion: 'eliminar' });
		expect(resolverAtajo({ key: 'Backspace' })).toEqual({ accion: 'eliminar' });
		expect(resolverAtajo({ key: 'Escape' })).toEqual({ accion: 'soltar' });

		expect(resolverAtajo({ key: 'ArrowUp' })).toEqual({ accion: 'mover', dx: 0, dy: -1 });
		expect(resolverAtajo({ key: 'ArrowDown', shiftKey: true })).toEqual({
			accion: 'mover',
			dx: 0,
			dy: 10
		});
		expect(resolverAtajo({ key: 'ArrowLeft' })).toEqual({ accion: 'mover', dx: -1, dy: 0 });
		expect(resolverAtajo({ key: 'ArrowRight', shiftKey: true })).toEqual({
			accion: 'mover',
			dx: 10,
			dy: 0
		});
	});

	it('devuelve null para teclas no asignadas o dentro de campos editables', () => {
		expect(resolverAtajo({ key: 'a' })).toBeNull();
		expect(resolverAtajo({ key: 'z', ctrlKey: true, altKey: true })).toBeNull();

		const input = document.createElement('input');
		expect(resolverAtajo({ key: 'Delete', target: input })).toBeNull();

		const editable = { isContentEditable: true } as unknown as EventTarget;
		expect(resolverAtajo({ key: 'z', ctrlKey: true, target: editable })).toBeNull();
	});

	it('lanza error si el evento es inválido', () => {
		expect(() => resolverAtajo(null as unknown as EventoTeclado)).toThrow(/válido/i);
	});

	it('resuelve los atajos para ordenar la hoja', () => {
		const conControl = (key: string, extra = {}) => resolverAtajo({ key, ctrlKey: true, ...extra })?.accion;
		expect(conControl('a')).toBe('seleccionar-todo');
		expect(conControl('x')).toBe('cortar');
		expect(conControl('g')).toBe('agrupar');
		expect(conControl('G', { shiftKey: true })).toBe('desagrupar');
	});

	it('guarda con Ctrl+S también mientras se escribe, pero no toma los demás atajos', () => {
		const target = { tagName: 'INPUT' } as unknown as EventTarget;
		expect(resolverAtajo({ key: 's', ctrlKey: true, target })?.accion).toBe('guardar');
		expect(resolverAtajo({ key: 'a', ctrlKey: true, target })).toBeNull();
	});
});
