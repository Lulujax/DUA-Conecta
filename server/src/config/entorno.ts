export type NivelRegistro = 'debug' | 'info' | 'warn' | 'error' | 'silent';

export interface ConfiguracionSmtp {
  host?: string;
  puerto: number;
  usuario?: string;
  contrasena?: string;
}

export interface ConfiguracionEntorno {
  puerto: number;
  entorno: string;
  urlBaseDatos: string;
  secretoJwt: string;
  urlFrontend: string;
  origenesAdicionales: string[];
  clavePixabay?: string;
  clavePexels?: string;
  smtp: ConfiguracionSmtp;
  idClienteGoogle?: string;
  nivelRegistro: NivelRegistro;
}

export class ErrorConfiguracion extends Error {
  constructor(mensaje: string) {
    super(mensaje);
    this.name = 'ErrorConfiguracion';
  }
}

const SECRETO_PROHIBIDO = 'CLAVE_SECRETA_DE_FALLBACK';
const LONGITUD_MINIMA_SECRETO = 20;
const NIVELES_VALIDOS = new Set<NivelRegistro>(['debug', 'info', 'warn', 'error', 'silent']);

function leerPuerto(valor: string | undefined, defecto: number, nombreVariable: string): number {
  if (valor === undefined || valor.trim() === '') {
    return defecto;
  }
  const texto = valor.trim();
  if (!/^\d+$/.test(texto)) {
    throw new ErrorConfiguracion(`${nombreVariable} debe ser un número entero entre 1 y 65535.`);
  }
  const numero = Number(texto);
  if (!Number.isInteger(numero) || numero < 1 || numero > 65535) {
    throw new ErrorConfiguracion(`${nombreVariable} debe ser un número entero entre 1 y 65535.`);
  }
  return numero;
}

function leerNivelRegistro(valor: string | undefined): NivelRegistro {
  if (valor === undefined || valor.trim() === '') {
    return 'info';
  }
  const normalizado = valor.trim().toLowerCase() as NivelRegistro;
  if (!NIVELES_VALIDOS.has(normalizado)) {
    throw new ErrorConfiguracion('LOG_LEVEL debe ser uno de: debug, info, warn, error, silent.');
  }
  return normalizado;
}

function leerOrigenesAdicionales(valor: string | undefined): string[] {
  if (!valor) {
    return [];
  }
  return valor
    .split(',')
    .map((origen) => origen.trim())
    .filter((origen) => origen.length > 0);
}

export function leerEntorno(variables: Record<string, string | undefined>): ConfiguracionEntorno {
  if (!variables || typeof variables !== 'object') {
    throw new ErrorConfiguracion('Las variables de entorno deben ser un objeto válido.');
  }

  const urlBaseDatos = variables.DATABASE_URL?.trim();
  if (!urlBaseDatos) {
    throw new ErrorConfiguracion('DATABASE_URL no está definida.');
  }

  const secretoJwt = variables.JWT_SECRET;
  if (!secretoJwt || secretoJwt === SECRETO_PROHIBIDO || secretoJwt.length < LONGITUD_MINIMA_SECRETO) {
    throw new ErrorConfiguracion('JWT_SECRET debe estar definida y tener al menos 20 caracteres. No uses el valor por defecto.');
  }

  const puerto = leerPuerto(variables.PORT, 3000, 'PORT');
  const puertoSmtp = leerPuerto(variables.SMTP_PORT, 587, 'SMTP_PORT');
  const nivelRegistro = leerNivelRegistro(variables.LOG_LEVEL);
  const urlFrontend = variables.FRONTEND_URL?.trim() || 'http://localhost:5173';
  const origenesAdicionales = leerOrigenesAdicionales(variables.ADDITIONAL_ORIGINS);

  return {
    puerto,
    entorno: variables.NODE_ENV?.trim() || 'development',
    urlBaseDatos,
    secretoJwt,
    urlFrontend,
    origenesAdicionales,
    clavePixabay: variables.PIXABAY_API_KEY,
    clavePexels: variables.PEXELS_API_KEY,
    smtp: {
      host: variables.SMTP_HOST,
      puerto: puertoSmtp,
      usuario: variables.SMTP_USER,
      contrasena: variables.SMTP_PASS
    },
    idClienteGoogle: variables.GOOGLE_CLIENT_ID?.trim() || undefined,
    nivelRegistro
  };
}
