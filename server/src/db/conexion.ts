import postgres from 'postgres';
import type { Sql } from 'postgres';

export type ConexionSql = Sql;

export function crearConexion(urlBaseDatos: string): ConexionSql {
  if (typeof urlBaseDatos !== 'string' || urlBaseDatos.trim().length === 0) {
    throw new Error('La URL de la base de datos es obligatoria.');
  }

  const esLocal = urlBaseDatos.includes('localhost') || urlBaseDatos.includes('127.0.0.1');

  return postgres(urlBaseDatos, {
    ssl: esLocal ? false : 'require',
    max: 10,
    idle_timeout: 20,
    connect_timeout: 30,
    onnotice: () => undefined
  });
}
