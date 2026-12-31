import dotenv from 'dotenv';
import type { Express } from 'express';
import { crearApp } from './src/app';
import { ErrorConfiguracion, leerEntorno } from './src/config/entorno';
import { crearContenedor } from './src/contenedor';
import { crearConexion } from './src/db/conexion';
import { asegurarEsquema } from './src/db/esquema';
import { crearRepositorioLimites } from './src/shared/middlewares/almacenLimites';
import { unaSolaVez } from './src/shared/preparacion';
import { crearRegistro } from './src/shared/registro';

dotenv.config();

const enVercel = Boolean(process.env.VERCEL);
let registro = crearRegistro('error');

function describirError(error: unknown) {
  return {
    tipoError: error instanceof Error ? error.name : 'desconocido',
    detalle: error instanceof ErrorConfiguracion ? error.message : undefined
  };
}

function construirServidor(): { app: Express; puerto: number; preparar: () => Promise<void> } {
  const configuracion = leerEntorno(process.env);
  registro = crearRegistro(configuracion.nivelRegistro);

  if (configuracion.urlFrontend === 'http://localhost:5173' && configuracion.entorno === 'production') {
    registro.warn('FRONTEND_URL usa localhost en producción');
  }

  const sql = crearConexion(configuracion.urlBaseDatos, enVercel);
  const preparar = unaSolaVez(() => asegurarEsquema(sql));
  const servicios = crearContenedor(sql, configuracion, registro);
  const app = crearApp({
    configuracion,
    registro,
    servicios,
    preparar,
    repositorioLimites: crearRepositorioLimites(sql)
  });

  return { app, puerto: configuracion.puerto, preparar };
}

function arrancar() {
  try {
    return construirServidor();
  } catch (error) {
    registro.error('Fallo al iniciar el servidor', describirError(error));
    throw error;
  }
}

const servidor = arrancar();

async function escuchar(): Promise<void> {
  try {
    await servidor.preparar();
    servidor.app.listen(servidor.puerto, () => {
      registro.info('Servidor iniciado', { puerto: servidor.puerto });
    });
  } catch (error) {
    registro.error('Fallo al iniciar el servidor', describirError(error));
    process.exit(1);
  }
}

if (!enVercel) {
  void escuchar();
}

export default servidor.app;
