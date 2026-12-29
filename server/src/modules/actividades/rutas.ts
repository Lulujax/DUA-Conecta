import { Router } from 'express';
import type { RequestHandler } from 'express';
import type { SolicitudAutenticada } from '../../shared/middlewares/autenticacion';
import type { ServicioActividades } from './servicio';

export interface DependenciasRutasActividades {
  servicio: ServicioActividades;
  exigirAutenticacion: RequestHandler;
}

export function crearRutasActividades(dependencias: DependenciasRutasActividades): Router {
  if (!dependencias.servicio || !dependencias.exigirAutenticacion) {
    throw new Error('Las dependencias de las rutas de actividades son obligatorias.');
  }

  const { servicio, exigirAutenticacion } = dependencias;
  const enrutador = Router();

  enrutador.post('/api/activities', exigirAutenticacion, async (req, res) => {
    const usuarioId = (req as SolicitudAutenticada).usuario?.id ?? 0;
    const resultado = await servicio.crear(usuarioId, req.body);
    res.json(resultado);
  });

  enrutador.get('/api/activities', exigirAutenticacion, async (req, res) => {
    const usuarioId = (req as SolicitudAutenticada).usuario?.id ?? 0;
    const resultado = await servicio.listar(usuarioId);
    res.json(resultado);
  });

  enrutador.post('/api/activities/:id/duplicar', exigirAutenticacion, async (req, res) => {
    const usuarioId = (req as SolicitudAutenticada).usuario?.id ?? 0;
    const resultado = await servicio.duplicar(usuarioId, req.params.id);
    res.status(201).json(resultado);
  });

  enrutador.get('/api/activities/:id', exigirAutenticacion, async (req, res) => {
    const usuarioId = (req as SolicitudAutenticada).usuario?.id ?? 0;
    const resultado = await servicio.obtener(usuarioId, req.params.id);
    res.json(resultado);
  });

  enrutador.put('/api/activities/:id', exigirAutenticacion, async (req, res) => {
    const usuarioId = (req as SolicitudAutenticada).usuario?.id ?? 0;
    const resultado = await servicio.actualizar(usuarioId, req.params.id, req.body);
    res.json(resultado);
  });

  enrutador.delete('/api/activities/:id', exigirAutenticacion, async (req, res) => {
    const usuarioId = (req as SolicitudAutenticada).usuario?.id ?? 0;
    const resultado = await servicio.eliminar(usuarioId, req.params.id);
    res.json(resultado);
  });

  return enrutador;
}
