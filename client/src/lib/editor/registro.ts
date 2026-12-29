export type NivelRegistro = 'silencio' | 'error' | 'aviso' | 'info' | 'depuracion';

export type DatosRegistro = Record<string, string | number | boolean | null | undefined>;

const PRIORIDAD_NIVEL: Record<NivelRegistro, number> = {
	silencio: 0,
	error: 1,
	aviso: 2,
	info: 3,
	depuracion: 4
};

const ALIAS_NIVEL: Record<string, NivelRegistro> = {
	silencio: 'silencio',
	silent: 'silencio',
	none: 'silencio',
	off: 'silencio',
	error: 'error',
	aviso: 'aviso',
	warn: 'aviso',
	warning: 'aviso',
	info: 'info',
	depuracion: 'depuracion',
	debug: 'depuracion'
};

const CLAVES_BLOQUEADAS = new Set([
	'email',
	'correo',
	'password',
	'contrasena',
	'contraseña',
	'token',
	'authorization',
	'name',
	'nombre',
	'body',
	'cuerpo',
	'content',
	'contenido'
]);

function resolverNivel(valor: unknown): NivelRegistro {
	if (typeof valor !== 'string') {
		return 'info';
	}
	const clave = valor.trim().toLowerCase();
	return ALIAS_NIVEL[clave] ?? 'info';
}

function limpiarDatos(datos?: DatosRegistro): DatosRegistro | undefined {
	if (!datos) {
		return undefined;
	}
	const seguro: DatosRegistro = {};
	for (const [clave, valor] of Object.entries(datos)) {
		if (CLAVES_BLOQUEADAS.has(clave.toLowerCase())) {
			continue;
		}
		if (valor !== undefined) {
			seguro[clave] = valor;
		}
	}
	return Object.keys(seguro).length > 0 ? seguro : undefined;
}

function leerNivelEntorno(): NivelRegistro {
	return resolverNivel(import.meta.env?.VITE_LOG_LEVEL);
}

export function crearRegistro(nivelInicial?: string) {
	let nivelActual: NivelRegistro =
		nivelInicial !== undefined ? resolverNivel(nivelInicial) : leerNivelEntorno();

	function emitir(nivel: Exclude<NivelRegistro, 'silencio'>, evento: string, datos?: DatosRegistro) {
		if (typeof evento !== 'string' || !evento.trim()) {
			throw new Error('El nombre del evento de registro es obligatorio.');
		}
		if (PRIORIDAD_NIVEL[nivel] > PRIORIDAD_NIVEL[nivelActual]) {
			return;
		}
		const payload = limpiarDatos(datos);
		const etiqueta = `[editor:${nivel}] ${evento}`;
		if (nivel === 'error') {
			if (payload) console.error(etiqueta, payload);
			else console.error(etiqueta);
		} else if (nivel === 'aviso') {
			if (payload) console.warn(etiqueta, payload);
			else console.warn(etiqueta);
		} else if (nivel === 'info') {
			if (payload) console.info(etiqueta, payload);
			else console.info(etiqueta);
		} else {
			if (payload) console.debug(etiqueta, payload);
			else console.debug(etiqueta);
		}
	}

	return {
		obtenerNivel(): NivelRegistro {
			return nivelActual;
		},
		establecerNivel(nivel: string): void {
			if (typeof nivel !== 'string' || !ALIAS_NIVEL[nivel.trim().toLowerCase()]) {
				throw new Error('El nivel de registro indicado no es válido.');
			}
			nivelActual = resolverNivel(nivel);
		},
		error(evento: string, datos?: DatosRegistro): void {
			emitir('error', evento, datos);
		},
		aviso(evento: string, datos?: DatosRegistro): void {
			emitir('aviso', evento, datos);
		},
		info(evento: string, datos?: DatosRegistro): void {
			emitir('info', evento, datos);
		},
		depuracion(evento: string, datos?: DatosRegistro): void {
			emitir('depuracion', evento, datos);
		}
	};
}

export const registro = crearRegistro();
