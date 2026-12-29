import { Router } from 'express';
import type { RequestHandler } from 'express';
import type { ServicioImagenes } from './servicio';

export interface DependenciasRutasImagenes {
  servicio: ServicioImagenes;
  exigirAutenticacion: RequestHandler;
}

export function crearRutasImagenes(dependencias: DependenciasRutasImagenes): Router {
  if (!dependencias.servicio || !dependencias.exigirAutenticacion) {
    throw new Error('Las dependencias de las rutas de imágenes son obligatorias.');
  }

  const { servicio, exigirAutenticacion } = dependencias;
  const enrutador = Router();

  enrutador.get('/api/search-images', async (req, res) => {
    const resultado = await servicio.buscar(req.query.query);
    res.json(resultado);
  });

  enrutador.get('/api/pixabay', async (req, res) => {
    const resultado = await servicio.buscarAliasPixabay(req.query.q);
    res.json(resultado);
  });

  enrutador.get('/api/image-proxy', exigirAutenticacion, async (req, res) => {
    const { buffer, tipoContenido } = await servicio.obtenerImagenProxy(req.query.url);
    res.setHeader('Content-Type', tipoContenido);
    res.setHeader('Cache-Control', 'private, max-age=86400');
    res.send(buffer);
  });

  return enrutador;
}
