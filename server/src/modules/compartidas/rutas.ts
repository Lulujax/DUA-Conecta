import { Router } from 'express';
import type { RequestHandler } from 'express';
import type { SolicitudAutenticada } from '../../shared/middlewares/autenticacion';
import type { Limitadores } from '../../shared/middlewares/limites';
import type { ServicioCompartidas } from './servicio';

export interface DependenciasRutasCompartidas {
  servicio: ServicioCompartidas;
  exigirAutenticacion: RequestHandler;
  limitadores: Limitadores;
}

export function crearRutasCompartidas(dependencias: DependenciasRutasCompartidas): Router {
  if (!dependencias.servicio || !dependencias.exigirAutenticacion || !dependencias.limitadores) {
    throw new Error('Las dependencias de las rutas de compartidas son obligatorias.');
  }

  const { servicio, exigirAutenticacion, limitadores } = dependencias;
  const enrutador = Router();

  enrutador.post('/api/activities/:id/enlace', exigirAutenticacion, async (req, res) => {
    const usuarioId = (req as SolicitudAutenticada).usuario?.id ?? 0;
    const resultado = await servicio.crearEnlace(usuarioId, req.params.id);
    res.status(201).json(resultado);
  });

  enrutador.delete('/api/activities/:id/enlace', exigirAutenticacion, async (req, res) => {
    const usuarioId = (req as SolicitudAutenticada).usuario?.id ?? 0;
    const resultado = await servicio.eliminarEnlace(usuarioId, req.params.id);
    res.json(resultado);
  });

  enrutador.get('/api/activities/:id/enlace', exigirAutenticacion, async (req, res) => {
    const usuarioId = (req as SolicitudAutenticada).usuario?.id ?? 0;
    const resultado = await servicio.obtenerEstado(usuarioId, req.params.id);
    res.json(resultado);
  });

  enrutador.get('/api/compartidas/:codigo', limitadores.compartidas, async (req, res) => {
    const resultado = await servicio.obtenerPublica(req.params.codigo);
    res.json(resultado);
  });

  enrutador.post(
    '/api/compartidas/:codigo/copia',
    limitadores.compartidas,
    exigirAutenticacion,
    async (req, res) => {
      const usuarioId = (req as SolicitudAutenticada).usuario?.id ?? 0;
      const resultado = await servicio.crearCopia(usuarioId, req.params.codigo);
      res.status(201).json(resultado);
    }
  );

  return enrutador;
}
