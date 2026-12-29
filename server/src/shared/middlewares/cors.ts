import cors from 'cors';
import type { RequestHandler } from 'express';
import { ErrorHttp } from '../errores';

const EXPRESION_PREVIEW_VERCEL = /^https:\/\/dua-conecta(-[a-z0-9-]+)?\.vercel\.app$/;

export function crearMiddlewareCors(
  urlFrontend: string,
  origenesAdicionales: readonly string[]
): RequestHandler {
  if (typeof urlFrontend !== 'string' || urlFrontend.trim().length === 0) {
    throw new Error('La URL del frontend es obligatoria para configurar CORS.');
  }
  if (!Array.isArray(origenesAdicionales)) {
    throw new Error('Los orígenes adicionales deben ser una lista.');
  }

  const origenesPermitidos = new Set<string>([
    urlFrontend,
    'http://localhost:5173',
    'http://localhost:4173',
    ...origenesAdicionales
  ]);

  return cors({
    origin: (origen, callback) => {
      if (!origen) {
        callback(null, true);
        return;
      }
      if (origenesPermitidos.has(origen) || EXPRESION_PREVIEW_VERCEL.test(origen)) {
        callback(null, true);
        return;
      }
      callback(new ErrorHttp(403, 'Origen no permitido por CORS.'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  });
}
