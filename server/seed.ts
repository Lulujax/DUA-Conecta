import dotenv from 'dotenv';
import { PLANTILLAS_BASE } from './datos/plantillas';
import { PLANTILLAS_NEE } from './datos/plantillas-nee';
import { ErrorConfiguracion, leerEntorno } from './src/config/entorno';
import { crearConexion } from './src/db/conexion';
import { asegurarEsquema } from './src/db/esquema';
import { crearRepositorioPlantillas } from './src/modules/plantillas/repositorio';
import { sembrarPlantillas } from './src/modules/plantillas/siembra';
import { crearRegistro } from './src/shared/registro';

dotenv.config();

async function cargarPlantillas(): Promise<void> {
  const registro = crearRegistro('info');
  try {
    const { urlBaseDatos } = leerEntorno(process.env);
    const sql = crearConexion(urlBaseDatos);
    await asegurarEsquema(sql);
    const conteo = await sql.begin((transaccion) =>
      sembrarPlantillas(
        crearRepositorioPlantillas(transaccion as unknown as typeof sql),
        [...PLANTILLAS_BASE, ...PLANTILLAS_NEE],
        registro
      )
    );
    registro.info('Plantillas cargadas', { creadas: conteo.creada, actualizadas: conteo.actualizada });
    await sql.end();
  } catch (error) {
    registro.error('Fallo al cargar las plantillas', {
      tipoError: error instanceof Error ? error.name : 'desconocido',
      detalle: error instanceof ErrorConfiguracion ? error.message : undefined
    });
    process.exit(1);
  }
}

await cargarPlantillas();
