const EXPRESION_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EXPRESION_ID = /^[1-9]\d{0,9}$/;
const ID_MAXIMO = 2147483647;
const LONGITUD_MINIMA_CONTRASENA = 8;
const BYTES_MAXIMOS_CONTRASENA = 72;

export function normalizarCorreo(correo: string): string {
  if (typeof correo !== 'string') {
    throw new Error('El correo debe ser una cadena de texto.');
  }
  return correo.trim().toLowerCase();
}

export function esCorreoValido(valor: unknown): valor is string {
  return typeof valor === 'string' && EXPRESION_CORREO.test(valor.trim());
}

export function esContrasenaValida(valor: unknown): valor is string {
  if (typeof valor !== 'string') {
    return false;
  }
  if (valor.length < LONGITUD_MINIMA_CONTRASENA) {
    return false;
  }
  return Buffer.byteLength(valor, 'utf8') <= BYTES_MAXIMOS_CONTRASENA;
}

export function parsearIdValido(valor: unknown): number | null {
  if (typeof valor === 'number') {
    if (Number.isInteger(valor) && valor >= 1 && valor <= ID_MAXIMO) {
      return valor;
    }
    return null;
  }
  if (typeof valor !== 'string' || !EXPRESION_ID.test(valor)) {
    return null;
  }
  const numero = Number(valor);
  if (!Number.isInteger(numero) || numero < 1 || numero > ID_MAXIMO) {
    return null;
  }
  return numero;
}

export function esIdValido(valor: unknown): boolean {
  return parsearIdValido(valor) !== null;
}

export function esObjetoPlano(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

export function esTextoOpcional(valor: unknown): valor is string | null | undefined {
  return valor === undefined || valor === null || typeof valor === 'string';
}

export function esNumeroOpcional(valor: unknown): valor is number | null | undefined {
  return valor === undefined || valor === null || (typeof valor === 'number' && Number.isFinite(valor));
}
