import type { Request, Response, NextFunction, RequestHandler } from 'express';
import jwt from 'jsonwebtoken';

export interface UsuarioAutenticado {
  id: number;
  email?: string;
  name?: string;
}

export type SolicitudAutenticada = Request & {
  usuario?: UsuarioAutenticado;
};

function extraerUsuarioDeCarga(carga: string | Record<string, unknown>): UsuarioAutenticado | null {
  if (typeof carga !== 'object' || carga === null) {
    return null;
  }
  const id = carga.id;
  if (typeof id !== 'number' || !Number.isInteger(id) || id <= 0) {
    return null;
  }
  return {
    id,
    email: typeof carga.email === 'string' ? carga.email : undefined,
    name: typeof carga.name === 'string' ? carga.name : undefined
  };
}

export function crearMiddlewareAutenticacion(secretoJwt: string): RequestHandler {
  if (typeof secretoJwt !== 'string' || secretoJwt.trim().length === 0) {
    throw new Error('El secreto JWT es obligatorio para crear el middleware de autenticación.');
  }

  return function exigirAutenticacion(
    req: Request,
    res: Response,
    next: NextFunction
  ): void {
    const cabecera = req.headers.authorization;
    const token = typeof cabecera === 'string' ? cabecera.split(' ')[1] : undefined;

    if (!token) {
      res.status(401).json({ error: 'Token de autorización faltante.' });
      return;
    }

    try {
      const decodificado = jwt.verify(token, secretoJwt);
      const usuario = extraerUsuarioDeCarga(decodificado);
      if (!usuario) {
        res.status(401).json({ error: 'Token inválido o expirado. Vuelve a iniciar sesión.' });
        return;
      }
      (req as SolicitudAutenticada).usuario = usuario;
      next();
    } catch {
      res.status(401).json({ error: 'Token inválido o expirado. Vuelve a iniciar sesión.' });
    }
  };
}
