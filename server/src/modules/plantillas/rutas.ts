import { Router } from 'express';
import type { ServicioPlantillas } from './servicio';

export interface DependenciasRutasPlantillas {
  servicio: ServicioPlantillas;
}

export function crearRutasPlantillas(dependencias: DependenciasRutasPlantillas): Router {
  if (!dependencias.servicio) {
    throw new Error('El servicio de plantillas es obligatorio para sus rutas.');
  }

  const { servicio } = dependencias;
  const enrutador = Router();

  enrutador.get('/templates', async (req, res) => {
    const resultado = await servicio.listar(req.query);
    res.json(resultado);
  });

  enrutador.get('/templates/:id', async (req, res) => {
    const resultado = await servicio.obtenerPorId(req.params.id);
    res.json(resultado);
  });

  return enrutador;
}
