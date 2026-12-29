export type EstadoGuardado = 'al-dia' | 'pendiente' | 'guardando' | 'sin-conexion';

export interface OpcionesGuardadoAutomatico<T = ReturnType<typeof setTimeout>> {
	esperaMs: number;
	guardar: () => Promise<boolean>;
	alCambiarEstado: (estado: EstadoGuardado) => void;
	programar?: (accion: () => void, esperaMs: number) => T;
	cancelar?: (id: T) => void;
}

export interface GuardadoAutomatico {
	avisarCambio: () => void;
	guardarYa: () => Promise<boolean>;
	reintentar: () => Promise<boolean>;
	detener: () => void;
}

function validarOpciones<T>(opciones: OpcionesGuardadoAutomatico<T>): void {
	if (!opciones || typeof opciones !== 'object') {
		throw new Error('Las opciones del guardado automático son obligatorias.');
	}
	if (!Number.isFinite(opciones.esperaMs) || opciones.esperaMs < 0) {
		throw new Error('El tiempo de espera debe ser un número mayor o igual a cero.');
	}
	if (typeof opciones.guardar !== 'function') {
		throw new Error('La función de guardado es obligatoria.');
	}
	if (typeof opciones.alCambiarEstado !== 'function') {
		throw new Error('La función para avisar cambios de estado es obligatoria.');
	}
	if (opciones.programar !== undefined && typeof opciones.programar !== 'function') {
		throw new Error('La función para programar el guardado no es válida.');
	}
	if (opciones.cancelar !== undefined && typeof opciones.cancelar !== 'function') {
		throw new Error('La función para cancelar el guardado no es válida.');
	}
}

export function crearGuardadoAutomatico<T = ReturnType<typeof setTimeout>>(
	opciones: OpcionesGuardadoAutomatico<T>
): GuardadoAutomatico {
	validarOpciones(opciones);

	const { esperaMs, guardar, alCambiarEstado } = opciones;
	const programar: (accion: () => void, ms: number) => T =
		opciones.programar ?? ((accion, ms) => setTimeout(accion, ms) as unknown as T);
	const cancelar: (id: T) => void =
		opciones.cancelar ?? ((id) => clearTimeout(id as unknown as ReturnType<typeof setTimeout>));

	let estado: EstadoGuardado = 'al-dia';
	let idProgramado: T | null = null;
	let hayProgramado = false;
	let guardadoEnCurso: Promise<boolean> | null = null;
	let cambioDuranteGuardado = false;
	let detenido = false;

	function cambiarEstado(nuevoEstado: EstadoGuardado): void {
		if (estado !== nuevoEstado) {
			estado = nuevoEstado;
			alCambiarEstado(nuevoEstado);
		}
	}

	function cancelarProgramado(): void {
		if (!hayProgramado) {
			return;
		}
		const id = idProgramado as T;
		idProgramado = null;
		hayProgramado = false;
		cancelar(id);
	}

	async function intentarGuardarUnaVez(): Promise<boolean> {
		try {
			return Boolean(await guardar());
		} catch {
			return false;
		}
	}

	function ejecutarGuardado(): Promise<boolean> {
		if (guardadoEnCurso) {
			return guardadoEnCurso;
		}
		cancelarProgramado();

		const promesa = (async (): Promise<boolean> => {
			try {
				while (true) {
					cambioDuranteGuardado = false;
					cambiarEstado('guardando');
					const exito = await intentarGuardarUnaVez();

					if (detenido) {
						return exito;
					}
					if (cambioDuranteGuardado) {
						continue;
					}
					cambiarEstado(exito ? 'al-dia' : 'sin-conexion');
					return exito;
				}
			} finally {
				guardadoEnCurso = null;
			}
		})();

		guardadoEnCurso = promesa;
		return promesa;
	}

	function avisarCambio(): void {
		if (detenido) {
			return;
		}
		cancelarProgramado();

		if (guardadoEnCurso) {
			cambioDuranteGuardado = true;
			return;
		}

		cambiarEstado('pendiente');
		hayProgramado = true;
		idProgramado = programar(() => {
			hayProgramado = false;
			idProgramado = null;
			if (!detenido) {
				void ejecutarGuardado();
			}
		}, esperaMs);
	}

	function guardarYa(): Promise<boolean> {
		if (guardadoEnCurso) {
			return guardadoEnCurso;
		}
		if (detenido) {
			return Promise.resolve(false);
		}
		return ejecutarGuardado();
	}

	function reintentar(): Promise<boolean> {
		if (guardadoEnCurso) {
			return guardadoEnCurso;
		}
		if (detenido) {
			return Promise.resolve(false);
		}
		if (estado === 'sin-conexion' || estado === 'pendiente') {
			return ejecutarGuardado();
		}
		return Promise.resolve(true);
	}

	function detener(): void {
		detenido = true;
		cambioDuranteGuardado = false;
		cancelarProgramado();
	}

	return {
		avisarCambio,
		guardarYa,
		reintentar,
		detener
	};
}
