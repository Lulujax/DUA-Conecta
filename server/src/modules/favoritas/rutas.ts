import { Router } from 'express';
import type { RequestHandler } from 'express';
import type { SolicitudAutenticada } from '../../shared/middlewares/autenticacion';
import type { ServicioFavoritas } from './servicio';

export interface DependenciasRutasFavoritas {
  servicio: ServicioFavoritas;
  exigirAutenticacion: RequestHandler;
}

export function crearRutasFavoritas(dependencias: DependenciasRutasFavoritas): Router {
  if (!dependencias.servicio || !dependencias.exigirAutenticacion) {
    throw new Error('Las dependencias de las rutas de favoritas son obligatorias.');
  }

  const { servicio, exigirAutenticacion } = dependencias;
  const enrutador = Router();

  enrutador.get('/api/favoritas', exigirAutenticacion, async (req, res) => {
    const usuarioId = (req as SolicitudAutenticada).usuario?.id ?? 0;
    const resultado = await servicio.listarIds(usuarioId);
    res.json(resultado);
  });

  enrutador.put('/api/favoritas/:plantillaId', exigirAutenticacion, async (req, res) => {
    const usuarioId = (req as SolicitudAutenticada).usuario?.id ?? 0;
    const resultado = await servicio.agregar(usuarioId, req.params.plantillaId);
    res.json(resultado);
  });

  enrutador.delete('/api/favoritas/:plantillaId', exigirAutenticacion, async (req, res) => {
    const usuarioId = (req as SolicitudAutenticada).usuario?.id ?? 0;
    const resultado = await servicio.quitar(usuarioId, req.params.plantillaId);
    res.json(resultado);
  });

  return enrutador;
}
