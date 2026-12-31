import type { ErrorRequestHandler } from 'express';
import { ErrorHttp } from '../errores';
import type { Registro } from '../registro';

interface ErrorConTipoCuerpo {
  type?: unknown;
  status?: unknown;
  statusCode?: unknown;
  body?: unknown;
}

function obtenerEstadoErrorCuerpo(error: unknown): number | undefined {
  if (typeof error !== 'object' || error === null) {
    return undefined;
  }
  const registroError = error as ErrorConTipoCuerpo;
  if (typeof registroError.status === 'number') {
    return registroError.status;
  }
  if (typeof registroError.statusCode === 'number') {
    return registroError.statusCode;
  }
  return undefined;
}

function obtenerTipoErrorCuerpo(error: unknown): string | undefined {
  if (typeof error !== 'object' || error === null) {
    return undefined;
  }
  const tipo = (error as ErrorConTipoCuerpo).type;
  return typeof tipo === 'string' ? tipo : undefined;
}

function esErrorJsonMalFormado(error: unknown): boolean {
  const tipo = obtenerTipoErrorCuerpo(error);
  if (tipo === 'entity.parse.failed') {
    return true;
  }
  const estado = obtenerEstadoErrorCuerpo(error);
  return error instanceof SyntaxError && estado === 400 && 'body' in error;
}

function esErrorCuerpoMuyGrande(error: unknown): boolean {
  const tipo = obtenerTipoErrorCuerpo(error);
  const estado = obtenerEstadoErrorCuerpo(error);
  return tipo === 'entity.too.large' || estado === 413;
}

function obtenerRutaSegura(ruta: string): string {
  return ruta.replace(/^(\/api\/compartidas\/)[^/]+/i, '$1:codigo');
}

export function crearMiddlewareErrores(registro: Registro): ErrorRequestHandler {
  if (!registro) {
    throw new Error('El registro es obligatorio para crear el middleware de errores.');
  }

  return function manejarErrores(error, req, res, _next): void {
    const rutaSegura = obtenerRutaSegura(req.path);

    if (error instanceof ErrorHttp) {
      if (error.estado >= 500) {
        registro.error('Error HTTP de servidor', {
          metodo: req.method,
          ruta: rutaSegura,
          estado: error.estado,
          codigoError: error.codigo
        });
      } else {
        registro.warn('Error HTTP de cliente', {
          metodo: req.method,
          ruta: rutaSegura,
          estado: error.estado,
          codigoError: error.codigo
        });
      }

      const respuesta = error.codigo
        ? { error: error.message, code: error.codigo }
        : { error: error.message };
      res.status(error.estado).json(respuesta);
      return;
    }

    if (esErrorCuerpoMuyGrande(error)) {
      registro.warn('Cuerpo de petición excede el límite permitido', {
        metodo: req.method,
        ruta: rutaSegura,
        estado: 413
      });
      res.status(413).json({ error: 'Lo que envías pesa demasiado. Si la hoja tiene fotos, quita o cambia alguna.' });
      return;
    }

    if (esErrorJsonMalFormado(error)) {
      registro.warn('JSON mal formado en petición', {
        metodo: req.method,
        ruta: rutaSegura,
        estado: 400
      });
      res.status(400).json({ error: 'El cuerpo JSON de la petición está mal formado.' });
      return;
    }

    registro.error('Error interno no controlado', {
      metodo: req.method,
      ruta: rutaSegura,
      estado: 500,
      tipoError: error instanceof Error ? error.name : 'desconocido'
    });
    res.status(500).json({ error: 'Error interno del servidor.' });
  };
}
