import { ErrorHttp } from '../../shared/errores';
import type { Registro } from '../../shared/registro';
import type {
  ProveedoresImagenes,
  RespuestaProxyImagen,
  ResultadoImagen
} from './proveedores';

export interface DependenciasServicioImagenes {
  proveedores: ProveedoresImagenes;
  registro: Registro;
}

export interface ServicioImagenes {
  buscar(consulta: unknown): Promise<{ success: true; hits: ResultadoImagen[] }>;
  buscarAliasPixabay(consulta: unknown): Promise<{ hits: ResultadoImagen[] }>;
  obtenerImagenProxy(urlCruda: unknown): Promise<RespuestaProxyImagen>;
}

export function crearServicioImagenes(
  dependencias: DependenciasServicioImagenes
): ServicioImagenes {
  if (!dependencias.proveedores || !dependencias.registro) {
    throw new Error('Las dependencias del servicio de imágenes son obligatorias.');
  }

  const { proveedores, registro } = dependencias;

  async function ejecutarBusqueda(consulta: string): Promise<ResultadoImagen[]> {
    if (!proveedores.hayProveedorConfigurado()) {
      throw new ErrorHttp(500, 'No hay ninguna API de imágenes configurada.');
    }

    try {
      return await proveedores.buscarImagenes(consulta);
    } catch (error) {
      if (error instanceof ErrorHttp) {
        throw error;
      }
      registro.error('Fallo al buscar imágenes', {
        estado: 500,
        tipoError: error instanceof Error ? error.name : 'desconocido'
      });
      throw new ErrorHttp(500, 'No se pudieron buscar imágenes.');
    }
  }

  return {
    async buscar(consulta) {
      if (typeof consulta !== 'string' || consulta.trim().length === 0) {
        throw new ErrorHttp(400, 'El parámetro query es requerido.');
      }
      const hits = await ejecutarBusqueda(consulta);
      return { success: true, hits };
    },

    async buscarAliasPixabay(consulta) {
      if (typeof consulta !== 'string' || consulta.trim().length === 0) {
        throw new ErrorHttp(400, 'El parámetro q es requerido.');
      }
      const hits = await ejecutarBusqueda(consulta);
      return { hits };
    },

    async obtenerImagenProxy(urlCruda) {
      if (typeof urlCruda !== 'string' || urlCruda.trim().length === 0) {
        throw new ErrorHttp(400, 'URL inválida.');
      }
      return proveedores.descargarImagenProxy(urlCruda);
    }
  };
}
