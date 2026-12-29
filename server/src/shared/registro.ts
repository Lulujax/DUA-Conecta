import type { NivelRegistro } from '../config/entorno';

export type DatosRegistro = Record<string, unknown>;

export interface SalidaRegistro {
  debug(linea: string): void;
  info(linea: string): void;
  warn(linea: string): void;
  error(linea: string): void;
}

export interface Registro {
  debug(mensaje: string, datos?: DatosRegistro): void;
  info(mensaje: string, datos?: DatosRegistro): void;
  warn(mensaje: string, datos?: DatosRegistro): void;
  error(mensaje: string, datos?: DatosRegistro): void;
}

const PESO_NIVEL: Record<NivelRegistro, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
  silent: 50
};

const CAMPOS_SENSIBLES = new Set([
  'email',
  'correo',
  'password',
  'newpassword',
  'currentpassword',
  'token',
  'code',
  'codigo',
  'codigohash',
  'authorization',
  'name',
  'nombre'
]);

const VALOR_OCULTO = '[oculto]';

function sanearValor(valor: unknown, visitados: WeakSet<object>): unknown {
  if (valor === null || typeof valor !== 'object') {
    return valor;
  }

  if (valor instanceof Date) {
    return valor.toISOString();
  }

  if (valor instanceof Error) {
    return { tipo: valor.name };
  }

  if (visitados.has(valor)) {
    return '[referencia]';
  }
  visitados.add(valor);

  if (Array.isArray(valor)) {
    return valor.map((elemento) => sanearValor(elemento, visitados));
  }

  const entrada = valor as Record<string, unknown>;
  const resultado: Record<string, unknown> = {};
  for (const [clave, contenido] of Object.entries(entrada)) {
    if (CAMPOS_SENSIBLES.has(clave.toLowerCase())) {
      resultado[clave] = VALOR_OCULTO;
    } else {
      resultado[clave] = sanearValor(contenido, visitados);
    }
  }
  return resultado;
}

export function sanearDatos<T extends DatosRegistro>(datos: T): DatosRegistro {
  if (!datos || typeof datos !== 'object' || Array.isArray(datos)) {
    throw new Error('Los datos a sanear deben ser un objeto.');
  }
  return sanearValor(datos, new WeakSet<object>()) as DatosRegistro;
}

const salidaConsola: SalidaRegistro = {
  debug: (linea) => console.debug(linea),
  info: (linea) => console.info(linea),
  warn: (linea) => console.warn(linea),
  error: (linea) => console.error(linea)
};

export function crearRegistro(
  nivel: NivelRegistro = 'info',
  salida: SalidaRegistro = salidaConsola
): Registro {
  if (!(nivel in PESO_NIVEL)) {
    throw new Error('El nivel de registro no es válido.');
  }

  const umbral = PESO_NIVEL[nivel];

  function emitir(
    nivelMensaje: Exclude<NivelRegistro, 'silent'>,
    mensaje: string,
    datos?: DatosRegistro
  ): void {
    if (PESO_NIVEL[nivelMensaje] < umbral) {
      return;
    }
    const evento: Record<string, unknown> = {
      nivel: nivelMensaje,
      marcaTiempo: new Date().toISOString(),
      mensaje
    };
    if (datos !== undefined) {
      evento.datos = sanearDatos(datos);
    }
    salida[nivelMensaje](JSON.stringify(evento));
  }

  return {
    debug: (mensaje, datos) => emitir('debug', mensaje, datos),
    info: (mensaje, datos) => emitir('info', mensaje, datos),
    warn: (mensaje, datos) => emitir('warn', mensaje, datos),
    error: (mensaje, datos) => emitir('error', mensaje, datos)
  };
}
