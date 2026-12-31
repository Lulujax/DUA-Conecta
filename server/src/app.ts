import express from 'express';
import type { Express } from 'express';
import type { ConfiguracionEntorno } from './config/entorno';
import { crearRutasActividades } from './modules/actividades/rutas';
import type { ServicioActividades } from './modules/actividades/servicio';
import { crearRutasCompartidas } from './modules/compartidas/rutas';
import type { ServicioCompartidas } from './modules/compartidas/servicio';
import { crearRutasCuentas } from './modules/cuentas/rutas';
import type { ServicioCuentas } from './modules/cuentas/servicio';
import { crearRutasFavoritas } from './modules/favoritas/rutas';
import type { ServicioFavoritas } from './modules/favoritas/servicio';
import { crearRutasImagenes } from './modules/imagenes/rutas';
import type { ServicioImagenes } from './modules/imagenes/servicio';
import { crearRutasPictogramas } from './modules/pictogramas/rutas';
import type { ServicioPictogramas } from './modules/pictogramas/servicio';
import { crearRutasPlantillas } from './modules/plantillas/rutas';
import type { ServicioPlantillas } from './modules/plantillas/servicio';
import { crearRutasProyectos } from './modules/proyectos/rutas';
import type { ServicioProyectos } from './modules/proyectos/servicio';
import type { RepositorioLimites } from './shared/middlewares/almacenLimites';
import { crearMiddlewareAutenticacion } from './shared/middlewares/autenticacion';
import { crearMiddlewareCors } from './shared/middlewares/cors';
import { crearMiddlewareErrores } from './shared/middlewares/errores';
import { sinPrefijoPublico } from './shared/middlewares/prefijo';
import { crearLimitadores } from './shared/middlewares/limites';
import type { Registro } from './shared/registro';

export interface ServiciosApp {
  cuentas: ServicioCuentas;
  plantillas: ServicioPlantillas;
  imagenes: ServicioImagenes;
  pictogramas: ServicioPictogramas;
  favoritas: ServicioFavoritas;
  actividades: ServicioActividades;
  compartidas: ServicioCompartidas;
  proyectos: ServicioProyectos;
}

export interface DependenciasApp {
  configuracion: ConfiguracionEntorno;
  registro: Registro;
  servicios: ServiciosApp;
  preparar?: () => Promise<void>;
  repositorioLimites?: RepositorioLimites;
}

export function crearApp(dependencias: DependenciasApp): Express {
  if (!dependencias.configuracion || !dependencias.registro || !dependencias.servicios) {
    throw new Error('Las dependencias de crearApp son obligatorias.');
  }

  const { configuracion, registro, servicios } = dependencias;
  const app = express();

  app.set('trust proxy', 1);
  app.use(sinPrefijoPublico);
  app.use(crearMiddlewareCors(configuracion.urlFrontend, configuracion.origenesAdicionales));
  app.get('/health', (_req, res) => {
    res.json({ ok: true, service: 'dua-conecta-api' });
  });

  const { preparar } = dependencias;
  if (preparar) {
    app.use(async (_req, _res, siguiente) => {
      await preparar();
      siguiente();
    });
  }

  app.use(express.json({ limit: '4mb' }));

  const limitadores = crearLimitadores(dependencias.repositorioLimites);
  app.use(limitadores.global);

  const exigirAutenticacion = crearMiddlewareAutenticacion(configuracion.secretoJwt);

  app.use(
    crearRutasCuentas({
      servicio: servicios.cuentas,
      exigirAutenticacion,
      limitadores
    })
  );
  app.use(
    crearRutasPlantillas({
      servicio: servicios.plantillas,
      exigirAutenticacion
    })
  );
  app.use(
    crearRutasFavoritas({
      servicio: servicios.favoritas,
      exigirAutenticacion
    })
  );
  app.use(
    crearRutasImagenes({
      servicio: servicios.imagenes,
      exigirAutenticacion
    })
  );
  app.use(
    crearRutasPictogramas({
      servicio: servicios.pictogramas
    })
  );
  app.use(
    crearRutasActividades({
      servicio: servicios.actividades,
      exigirAutenticacion
    })
  );
  app.use(
    crearRutasCompartidas({
      servicio: servicios.compartidas,
      exigirAutenticacion,
      limitadores
    })
  );
  app.use(
    crearRutasProyectos({
      servicio: servicios.proyectos,
      exigirAutenticacion
    })
  );

  app.use(crearMiddlewareErrores(registro));

  return app;
}
