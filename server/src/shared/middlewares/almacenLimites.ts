import crypto from 'crypto';
import type { Options, Store } from 'express-rate-limit';
import type { ConexionSql } from '../../db/conexion';

export interface ConteoPeticiones {
  total: number;
  reiniciaEn: Date;
}

export interface RepositorioLimites {
  sumar(clave: string, ventanaMs: number): Promise<ConteoPeticiones>;
  restar(clave: string): Promise<void>;
  borrar(clave: string): Promise<void>;
}

export function crearRepositorioLimites(sql: ConexionSql): RepositorioLimites {
  if (!sql) {
    throw new Error('La conexión SQL es obligatoria para el repositorio de límites.');
  }
  return {
    async sumar(clave, ventanaMs) {
      const segundos = ventanaMs / 1000;
      const filas = await sql<{ total: number; reinicia_en: Date }[]>`
        INSERT INTO limites_peticiones AS actual (clave, total, reinicia_en)
        VALUES (${clave}, 1, NOW() + make_interval(secs => ${segundos}))
        ON CONFLICT (clave) DO UPDATE SET
          total = CASE WHEN actual.reinicia_en <= NOW() THEN 1 ELSE actual.total + 1 END,
          reinicia_en = CASE WHEN actual.reinicia_en <= NOW() THEN EXCLUDED.reinicia_en ELSE actual.reinicia_en END
        RETURNING total, reinicia_en
      `;
      const fila = filas[0];
      if (!fila) {
        throw new Error('No se recibió el conteo de peticiones.');
      }
      return { total: fila.total, reiniciaEn: new Date(fila.reinicia_en) };
    },
    async restar(clave) {
      await sql`UPDATE limites_peticiones SET total = GREATEST(total - 1, 0) WHERE clave = ${clave}`;
    },
    async borrar(clave) {
      await sql`DELETE FROM limites_peticiones WHERE clave = ${clave}`;
    }
  };
}

export function crearAlmacenLimites(repositorio: RepositorioLimites, prefijo: string): Store {
  if (!repositorio || typeof prefijo !== 'string' || prefijo.length === 0) {
    throw new Error('El repositorio y el prefijo del límite son obligatorios.');
  }
  let ventanaMs = 0;
  const cifrar = (clave: string) =>
    crypto.createHash('sha256').update(`${prefijo}:${clave}`).digest('hex');

  return {
    prefix: prefijo,
    localKeys: false,
    init(opciones: Options) {
      ventanaMs = opciones.windowMs;
    },
    async increment(clave: string) {
      const conteo = await repositorio.sumar(cifrar(clave), ventanaMs);
      return { totalHits: conteo.total, resetTime: conteo.reiniciaEn };
    },
    async decrement(clave: string) {
      await repositorio.restar(cifrar(clave));
    },
    async resetKey(clave: string) {
      await repositorio.borrar(cifrar(clave));
    }
  };
}
