export type TipoAviso = 'success' | 'error' | 'info';

export interface Aviso {
	id: number;
	message: string;
	type: TipoAviso;
}

const DURACION_NORMAL_MS = 5000;
const DURACION_ERROR_MS = 8000;

class GestorAvisos {
	toasts = $state<Aviso[]>([]);
	private siguienteId = 0;
	private temporizadores = new Map<number, ReturnType<typeof setTimeout>>();

	add(message: string, type: TipoAviso = 'info'): number {
		if (typeof message !== 'string') {
			throw new Error('El mensaje del aviso debe ser una cadena de caracteres.');
		}
		const texto = message.trim();
		if (texto.length === 0) {
			return -1;
		}

		this.siguienteId += 1;
		const id = this.siguienteId;
		this.toasts.push({ id, message: texto, type });

		const duracion = type === 'error' ? DURACION_ERROR_MS : DURACION_NORMAL_MS;
		const temporizador = setTimeout(() => {
			this.remove(id);
		}, duracion);
		this.temporizadores.set(id, temporizador);

		return id;
	}

	remove(id: number): void {
		if (typeof id !== 'number') {
			throw new Error('El identificador del aviso debe ser un número.');
		}
		const temporizador = this.temporizadores.get(id);
		if (temporizador !== undefined) {
			clearTimeout(temporizador);
			this.temporizadores.delete(id);
		}
		this.toasts = this.toasts.filter((aviso) => aviso.id !== id);
	}

	success(mensaje: string): number {
		return this.add(mensaje, 'success');
	}

	error(mensaje: string): number {
		return this.add(mensaje, 'error');
	}

	info(mensaje: string): number {
		return this.add(mensaje, 'info');
	}
}

export const toast = new GestorAvisos();
