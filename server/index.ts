import dotenv from 'dotenv';
import { crearApp } from './src/app';
import { ErrorConfiguracion, leerEntorno } from './src/config/entorno';
import { crearContenedor } from './src/contenedor';
import { crearConexion } from './src/db/conexion';
import { asegurarEsquema } from './src/db/esquema';
import { crearRegistro } from './src/shared/registro';

dotenv.config();

async function iniciarServidor(): Promise<void> {
  let registro = crearRegistro('error');
  try {
    const configuracion = leerEntorno(process.env);
    registro = crearRegistro(configuracion.nivelRegistro);

    if (configuracion.urlFrontend === 'http://localhost:5173' && configuracion.entorno === 'production') {
      registro.warn('FRONTEND_URL usa localhost en producción');
    }

    const sql = crearConexion(configuracion.urlBaseDatos);
    await asegurarEsquema(sql);
    const servicios = crearContenedor(sql, configuracion, registro);
    const app = crearApp({ configuracion, registro, servicios });

    app.listen(configuracion.puerto, () => {
      registro.info('Servidor iniciado', { puerto: configuracion.puerto });
    });
  } catch (error) {
    registro.error('Fallo al iniciar el servidor', {
      tipoError: error instanceof Error ? error.name : 'desconocido',
      detalle: error instanceof ErrorConfiguracion ? error.message : undefined
    });
    process.exit(1);
  }
}

void iniciarServidor();
