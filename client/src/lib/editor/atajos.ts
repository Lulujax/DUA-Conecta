export interface EventoTeclado {
	key: string;
	ctrlKey?: boolean;
	metaKey?: boolean;
	shiftKey?: boolean;
	altKey?: boolean;
	target?: EventTarget | null;
	preventDefault?: () => void;
}

export type AtajoResuelto =
	| { accion: 'deshacer' }
	| { accion: 'rehacer' }
	| { accion: 'copiar' }
	| { accion: 'cortar' }
	| { accion: 'seleccionar-todo' }
	| { accion: 'agrupar' }
	| { accion: 'desagrupar' }
	| { accion: 'guardar' }
	| { accion: 'pegar' }
	| { accion: 'duplicar' }
	| { accion: 'eliminar' }
	| { accion: 'soltar' }
	| { accion: 'mover'; dx: number; dy: number };

const ETIQUETAS_EDICION = new Set(['INPUT', 'TEXTAREA', 'SELECT']);

function estaEnCampoEditable(objetivo: EventTarget | null | undefined): boolean {
	if (!objetivo || typeof objetivo !== 'object') {
		return false;
	}
	const elemento = objetivo as { isContentEditable?: boolean; tagName?: string };
	if (elemento.isContentEditable === true) {
		return true;
	}
	if (typeof elemento.tagName === 'string') {
		return ETIQUETAS_EDICION.has(elemento.tagName.toUpperCase());
	}
	return false;
}

export function resolverAtajo(evento: EventoTeclado): AtajoResuelto | null {
	if (!evento || typeof evento.key !== 'string') {
		throw new Error('El evento de teclado no es válido.');
	}
	const conModificador = Boolean(evento.ctrlKey || evento.metaKey);
	const tecla = evento.key.toLowerCase();

	if (conModificador && !evento.altKey && !evento.shiftKey && tecla === 's') {
		return { accion: 'guardar' };
	}
	if (estaEnCampoEditable(evento.target)) {
		return null;
	}
	if (evento.altKey) {
		return null;
	}

	if (conModificador) {
		if (tecla === 'z' && evento.shiftKey) {
			return { accion: 'rehacer' };
		}
		if (tecla === 'y') {
			return { accion: 'rehacer' };
		}
		if (tecla === 'z') {
			return { accion: 'deshacer' };
		}
		if (tecla === 'c') {
			return { accion: 'copiar' };
		}
		if (tecla === 'x') {
			return { accion: 'cortar' };
		}
		if (tecla === 'a') {
			return { accion: 'seleccionar-todo' };
		}
		if (tecla === 'g') {
			return { accion: evento.shiftKey ? 'desagrupar' : 'agrupar' };
		}
		if (tecla === 'v') {
			return { accion: 'pegar' };
		}
		if (tecla === 'd') {
			return { accion: 'duplicar' };
		}
		return null;
	}

	if (evento.key === 'Escape') {
		return { accion: 'soltar' };
	}
	if (evento.key === 'Delete' || evento.key === 'Backspace') {
		return { accion: 'eliminar' };
	}

	const paso = evento.shiftKey ? 10 : 1;
	if (evento.key === 'ArrowUp') {
		return { accion: 'mover', dx: 0, dy: -paso };
	}
	if (evento.key === 'ArrowDown') {
		return { accion: 'mover', dx: 0, dy: paso };
	}
	if (evento.key === 'ArrowLeft') {
		return { accion: 'mover', dx: -paso, dy: 0 };
	}
	if (evento.key === 'ArrowRight') {
		return { accion: 'mover', dx: paso, dy: 0 };
	}

	return null;
}
