import type { ServiciosApp } from './app';
import type { ConfiguracionEntorno } from './config/entorno';
import type { ConexionSql } from './db/conexion';
import { crearRepositorioActividades } from './modules/actividades/repositorio';
import { crearServicioActividades } from './modules/actividades/servicio';
import { crearRepositorioCompartidas } from './modules/compartidas/repositorio';
import { crearServicioCompartidas } from './modules/compartidas/servicio';
import { crearServicioCorreo } from './modules/cuentas/correo';
import { crearVerificadorGoogle } from './modules/cuentas/google';
import { crearRepositorioCuentas } from './modules/cuentas/repositorio';
import { crearServicioCuentas } from './modules/cuentas/servicio';
import { crearRepositorioFavoritas } from './modules/favoritas/repositorio';
import { crearServicioFavoritas } from './modules/favoritas/servicio';
import { crearProveedoresImagenes } from './modules/imagenes/proveedores';
import { crearServicioImagenes } from './modules/imagenes/servicio';
import { crearProveedorArasaac } from './modules/pictogramas/proveedor';
import { crearServicioPictogramas } from './modules/pictogramas/servicio';
import { crearRepositorioPlantillas } from './modules/plantillas/repositorio';
import { crearServicioPlantillas } from './modules/plantillas/servicio';
import { crearRepositorioProyectos } from './modules/proyectos/repositorio';
import { crearServicioProyectos } from './modules/proyectos/servicio';
import type { Registro } from './shared/registro';

export function crearContenedor(
  sql: ConexionSql,
  configuracion: ConfiguracionEntorno,
  registro: Registro
): ServiciosApp {
  if (!sql || !configuracion || !registro) {
    throw new Error('La conexión SQL, la configuración y el registro son obligatorios.');
  }

  const repositorioCuentas = crearRepositorioCuentas(sql);
  const servicioCorreo = crearServicioCorreo(configuracion.smtp);
  const cuentas = crearServicioCuentas({
    repositorio: repositorioCuentas,
    correo: servicioCorreo,
    secretoJwt: configuracion.secretoJwt,
    urlFrontend: configuracion.urlFrontend,
    registro,
    verificarGoogle: configuracion.idClienteGoogle
      ? crearVerificadorGoogle(configuracion.idClienteGoogle)
      : undefined
  });

  const repositorioPlantillas = crearRepositorioPlantillas(sql);
  const plantillas = crearServicioPlantillas({
    repositorio: repositorioPlantillas,
    registro
  });

  const repositorioFavoritas = crearRepositorioFavoritas(sql);
  const favoritas = crearServicioFavoritas({
    repositorio: repositorioFavoritas,
    repositorioPlantillas,
    registro
  });

  const proveedoresImagenes = crearProveedoresImagenes({
    clavePixabay: configuracion.clavePixabay,
    clavePexels: configuracion.clavePexels,
    registro
  });
  const imagenes = crearServicioImagenes({
    proveedores: proveedoresImagenes,
    registro
  });

  const proveedorPictogramas = crearProveedorArasaac({
    registro
  });
  const pictogramas = crearServicioPictogramas({
    proveedor: proveedorPictogramas,
    registro
  });

  const repositorioActividades = crearRepositorioActividades(sql);
  const actividades = crearServicioActividades({
    repositorio: repositorioActividades,
    registro
  });

  const repositorioCompartidas = crearRepositorioCompartidas(sql);
  const compartidas = crearServicioCompartidas({
    repositorio: repositorioCompartidas,
    repositorioActividades,
    registro
  });

  const repositorioProyectos = crearRepositorioProyectos(sql);
  const proyectos = crearServicioProyectos({
    repositorio: repositorioProyectos,
    registro
  });

  return {
    cuentas,
    plantillas,
    imagenes,
    pictogramas,
    favoritas,
    actividades,
    compartidas,
    proyectos
  };
}
