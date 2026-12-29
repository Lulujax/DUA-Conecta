import { Router } from 'express';
import type { RequestHandler } from 'express';
import type { SolicitudAutenticada } from '../../shared/middlewares/autenticacion';
import type { ServicioProyectos } from './servicio';

export interface DependenciasRutasProyectos {
  servicio: ServicioProyectos;
  exigirAutenticacion: RequestHandler;
}

export function crearRutasProyectos(dependencias: DependenciasRutasProyectos): Router {
  if (!dependencias.servicio || !dependencias.exigirAutenticacion) {
    throw new Error('Las dependencias de las rutas de proyectos son obligatorias.');
  }

  const { servicio, exigirAutenticacion } = dependencias;
  const enrutador = Router();

  enrutador.post('/projects', exigirAutenticacion, async (req, res) => {
    const usuarioId = (req as SolicitudAutenticada).usuario?.id ?? 0;
    const resultado = await servicio.crear(usuarioId, req.body);
    res.json(resultado);
  });

  enrutador.get('/projects', exigirAutenticacion, async (req, res) => {
    const usuarioId = (req as SolicitudAutenticada).usuario?.id ?? 0;
    const resultado = await servicio.listar(usuarioId);
    res.json(resultado);
  });

  return enrutador;
}
