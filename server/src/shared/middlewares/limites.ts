import rateLimit from 'express-rate-limit';
import type { RequestHandler } from 'express';

export interface Limitadores {
  global: RequestHandler;
  autenticacion: RequestHandler;
  recuperacionContrasena: RequestHandler;
  compartidas: RequestHandler;
}

const LIMITE_GLOBAL_POR_ESCUELA = 3000;

export function crearLimitadores(): Limitadores {
  const global = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: LIMITE_GLOBAL_POR_ESCUELA,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Demasiadas peticiones. Inténtalo más tarde.' }
  });

  const autenticacion = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.' }
  });

  const recuperacionContrasena = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Demasiadas solicitudes de recuperación. Inténtalo más tarde.' }
  });

  const compartidas = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 60,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Demasiadas consultas de enlaces compartidos. Inténtalo más tarde.' }
  });

  return { global, autenticacion, recuperacionContrasena, compartidas };
}
