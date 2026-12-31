import postgres from 'postgres';
import type { Sql } from 'postgres';

export type ConexionSql = Sql;

export function limpiarUrlBaseDatos(urlBaseDatos: string): string {
  if (typeof urlBaseDatos !== 'string' || urlBaseDatos.trim().length === 0) {
    throw new Error('La URL de la base de datos es obligatoria.');
  }
  return urlBaseDatos
    .trim()
    .replace(/([?&])channel_binding=[^&]*(&|$)/, '$1')
    .replace(/[?&]$/, '');
}

export function crearConexion(urlBaseDatos: string, enVercel = false): ConexionSql {
  const url = limpiarUrlBaseDatos(urlBaseDatos);
  const esLocal = url.includes('localhost') || url.includes('127.0.0.1');

  return postgres(url, {
    ssl: esLocal ? false : 'require',
    max: enVercel ? 3 : 10,
    prepare: !url.includes('-pooler.'),
    idle_timeout: 20,
    connect_timeout: 30,
    onnotice: () => undefined
  });
}
