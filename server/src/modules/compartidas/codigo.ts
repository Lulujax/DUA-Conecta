import crypto from 'crypto';

export const BYTES_CODIGO_COMPARTIDO = 32;
const EXPRESION_CODIGO_COMPARTIDO = /^[A-Za-z0-9_-]{43}$/;

export function generarCodigoCompartido(): string {
  return crypto.randomBytes(BYTES_CODIGO_COMPARTIDO).toString('base64url');
}

export function esCodigoCompartidoValido(valor: unknown): valor is string {
  return typeof valor === 'string' && EXPRESION_CODIGO_COMPARTIDO.test(valor);
}

export function calcularHashCodigo(codigo: string): string {
  if (!esCodigoCompartidoValido(codigo)) {
    throw new Error('El código compartido no tiene un formato válido.');
  }
  return crypto.createHash('sha256').update(codigo, 'utf8').digest('hex');
}
