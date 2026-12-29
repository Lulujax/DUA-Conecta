import { Router } from 'express';
import type { ServicioPictogramas } from './servicio';

export interface DependenciasRutasPictogramas {
  servicio: ServicioPictogramas;
}

export function crearRutasPictogramas(dependencias: DependenciasRutasPictogramas): Router {
  if (!dependencias.servicio) {
    throw new Error('El servicio de pictogramas es obligatorio para sus rutas.');
  }

  const { servicio } = dependencias;
  const enrutador = Router();

  enrutador.get('/api/pictogramas', async (req, res) => {
    const resultado = await servicio.buscar(req.query);
    res.json(resultado);
  });

  return enrutador;
}
