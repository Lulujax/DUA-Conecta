import { Router } from 'express';
import type { NextFunction, Request, RequestHandler, Response } from 'express';
import type { SolicitudAutenticada } from '../../shared/middlewares/autenticacion';
import type { ServicioPlantillas } from './servicio';

export interface DependenciasRutasPlantillas {
  servicio: ServicioPlantillas;
  exigirAutenticacion: RequestHandler;
}

export function crearRutasPlantillas(dependencias: DependenciasRutasPlantillas): Router {
  if (!dependencias.servicio || !dependencias.exigirAutenticacion) {
    throw new Error('Las dependencias de las rutas de plantillas son obligatorias.');
  }

  const { servicio, exigirAutenticacion } = dependencias;
  const enrutador = Router();

  function exigirSesionSiFavoritas(req: Request, res: Response, next: NextFunction): void {
    if (req.query.favoritas === '1') {
      exigirAutenticacion(req, res, next);
      return;
    }
    next();
  }

  enrutador.get('/templates', exigirSesionSiFavoritas, async (req, res) => {
    const usuarioId = (req as SolicitudAutenticada).usuario?.id;
    const resultado = await servicio.listar(req.query, usuarioId);
    res.json(resultado);
  });

  enrutador.get('/templates/:id', async (req, res) => {
    const resultado = await servicio.obtenerPorId(req.params.id);
    res.json(resultado);
  });

  return enrutador;
}
