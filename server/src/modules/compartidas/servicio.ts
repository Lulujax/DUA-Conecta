import { ErrorHttp } from '../../shared/errores';
import type { Registro } from '../../shared/registro';
import { parsearIdValido } from '../../shared/validaciones';
import type { ActividadCreada, RepositorioActividades } from '../actividades/repositorio';
import { recortarNombreActividad } from '../actividades/servicio';
import {
  calcularHashCodigo,
  esCodigoCompartidoValido,
  generarCodigoCompartido
} from './codigo';
import type {
  ActividadCompartidaPublica,
  RepositorioCompartidas
} from './repositorio';

const MENSAJE_ENLACE_NO_DISPONIBLE = 'Este enlace no existe o dejó de compartirse.';

export interface DependenciasServicioCompartidas {
  repositorio: RepositorioCompartidas;
  repositorioActividades: Pick<RepositorioActividades, 'buscarPorIdYUsuario' | 'crear'>;
  registro: Registro;
  generarCodigo?: () => string;
}

export interface ServicioCompartidas {
  crearEnlace(usuarioId: number, actividadIdCrudo: unknown): Promise<{ codigo: string }>;
  eliminarEnlace(usuarioId: number, actividadIdCrudo: unknown): Promise<{ ok: true }>;
  obtenerEstado(usuarioId: number, actividadIdCrudo: unknown): Promise<{ compartida: boolean }>;
  obtenerPublica(codigoCrudo: unknown): Promise<{ actividad: ActividadCompartidaPublica }>;
  crearCopia(usuarioId: number, codigoCrudo: unknown): Promise<{ activity: ActividadCreada }>;
}

function validarUsuarioId(usuarioId: number): void {
  if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
    throw new ErrorHttp(401, 'Token inválido o expirado. Vuelve a iniciar sesión.');
  }
}

export function crearServicioCompartidas(
  dependencias: DependenciasServicioCompartidas
): ServicioCompartidas {
  if (
    !dependencias.repositorio ||
    !dependencias.repositorioActividades ||
    !dependencias.registro
  ) {
    throw new Error('Las dependencias del servicio de compartidas son obligatorias.');
  }

  const { repositorio, repositorioActividades, registro } = dependencias;
  const generarCodigo = dependencias.generarCodigo ?? generarCodigoCompartido;

  async function exigirActividadPropia(
    usuarioId: number,
    actividadIdCrudo: unknown
  ): Promise<number> {
    const actividadId = parsearIdValido(actividadIdCrudo);
    if (actividadId === null) {
      throw new ErrorHttp(404, 'Actividad no encontrada.');
    }
    const actividad = await repositorioActividades.buscarPorIdYUsuario(actividadId, usuarioId);
    if (!actividad) {
      throw new ErrorHttp(404, 'Actividad no encontrada.');
    }
    return actividadId;
  }

  function obtenerHashDesdeCodigo(codigoCrudo: unknown): string {
    if (!esCodigoCompartidoValido(codigoCrudo)) {
      throw new ErrorHttp(404, MENSAJE_ENLACE_NO_DISPONIBLE);
    }
    return calcularHashCodigo(codigoCrudo);
  }

  return {
    async crearEnlace(usuarioId, actividadIdCrudo) {
      validarUsuarioId(usuarioId);
      try {
        const actividadId = await exigirActividadPropia(usuarioId, actividadIdCrudo);
        const codigo = generarCodigo();
        const codigoHash = calcularHashCodigo(codigo);
        await repositorio.guardarEnlace(actividadId, codigoHash);
        registro.info('Enlace compartido creado', {
          usuarioId,
          actividadId,
          estado: 201
        });
        return { codigo };
      } catch (error) {
        if (error instanceof ErrorHttp) {
          throw error;
        }
        registro.error('Fallo al crear enlace compartido', {
          usuarioId,
          estado: 500,
          tipoError: error instanceof Error ? error.name : 'desconocido'
        });
        throw new ErrorHttp(500, 'No se pudo crear el enlace compartido.');
      }
    },

    async eliminarEnlace(usuarioId, actividadIdCrudo) {
      validarUsuarioId(usuarioId);
      try {
        const actividadId = await exigirActividadPropia(usuarioId, actividadIdCrudo);
        await repositorio.eliminarPorActividad(actividadId);
        registro.info('Enlace compartido eliminado', {
          usuarioId,
          actividadId,
          estado: 200
        });
        return { ok: true };
      } catch (error) {
        if (error instanceof ErrorHttp) {
          throw error;
        }
        registro.error('Fallo al eliminar enlace compartido', {
          usuarioId,
          estado: 500,
          tipoError: error instanceof Error ? error.name : 'desconocido'
        });
        throw new ErrorHttp(500, 'No se pudo dejar de compartir la actividad.');
      }
    },

    async obtenerEstado(usuarioId, actividadIdCrudo) {
      validarUsuarioId(usuarioId);
      try {
        const actividadId = await exigirActividadPropia(usuarioId, actividadIdCrudo);
        const compartida = await repositorio.tieneEnlace(actividadId);
        return { compartida };
      } catch (error) {
        if (error instanceof ErrorHttp) {
          throw error;
        }
        registro.error('Fallo al consultar estado de enlace compartido', {
          usuarioId,
          estado: 500,
          tipoError: error instanceof Error ? error.name : 'desconocido'
        });
        throw new ErrorHttp(500, 'No se pudo consultar el estado del enlace.');
      }
    },

    async obtenerPublica(codigoCrudo) {
      const codigoHash = obtenerHashDesdeCodigo(codigoCrudo);
      try {
        const encontrada = await repositorio.buscarPublicaPorHash(codigoHash);
        if (!encontrada) {
          throw new ErrorHttp(404, MENSAJE_ENLACE_NO_DISPONIBLE);
        }
        return {
          actividad: {
            name: encontrada.name,
            elements: structuredClone(encontrada.elements)
          }
        };
      } catch (error) {
        if (error instanceof ErrorHttp) {
          throw error;
        }
        registro.error('Fallo al obtener actividad compartida', {
          estado: 500,
          tipoError: error instanceof Error ? error.name : 'desconocido'
        });
        throw new ErrorHttp(500, 'No se pudo cargar la actividad compartida.');
      }
    },

    async crearCopia(usuarioId, codigoCrudo) {
      validarUsuarioId(usuarioId);
      const codigoHash = obtenerHashDesdeCodigo(codigoCrudo);
      try {
        const origen = await repositorio.buscarParaCopiaPorHash(codigoHash);
        if (!origen) {
          throw new ErrorHttp(404, MENSAJE_ENLACE_NO_DISPONIBLE);
        }
        const creada = await repositorioActividades.crear({
          usuarioId,
          nombre: recortarNombreActividad(origen.name),
          elementos: structuredClone(origen.elements),
          imagenVistaPrevia: origen.preview_img,
          plantillaId: origen.template_id,
          categoria: origen.category,
          urlMiniatura: origen.thumbnail_url
        });
        registro.info('Actividad copiada desde enlace compartido', {
          usuarioId,
          actividadId: creada.id,
          estado: 201
        });
        return { activity: creada };
      } catch (error) {
        if (error instanceof ErrorHttp) {
          throw error;
        }
        registro.error('Fallo al copiar actividad compartida', {
          usuarioId,
          estado: 500,
          tipoError: error instanceof Error ? error.name : 'desconocido'
        });
        throw new ErrorHttp(500, 'No se pudo copiar la actividad compartida.');
      }
    }
  };
}
