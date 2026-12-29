import { ErrorHttp } from '../../shared/errores';
import type { Registro } from '../../shared/registro';
import {
  esObjetoPlano,
  esTextoOpcional,
  parsearIdValido
} from '../../shared/validaciones';
import type {
  ActividadCompleta,
  ActividadCreada,
  ActividadResumen,
  RepositorioActividades
} from './repositorio';

export interface DependenciasServicioActividades {
  repositorio: RepositorioActividades;
  registro: Registro;
}

export interface ServicioActividades {
  crear(
    usuarioId: number,
    cuerpo: unknown
  ): Promise<{ success: true; activityId: number; activity: ActividadCreada }>;
  listar(usuarioId: number): Promise<{ activities: ActividadResumen[] }>;
  obtener(usuarioId: number, idCrudo: unknown): Promise<{ activity: ActividadCompleta }>;
  actualizar(
    usuarioId: number,
    idCrudo: unknown,
    cuerpo: unknown
  ): Promise<{ success: true; message: string }>;
  eliminar(usuarioId: number, idCrudo: unknown): Promise<{ success: true }>;
}

function validarUsuarioId(usuarioId: number): void {
  if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
    throw new ErrorHttp(401, 'Token inválido o expirado. Vuelve a iniciar sesión.');
  }
}

export function crearServicioActividades(
  dependencias: DependenciasServicioActividades
): ServicioActividades {
  if (!dependencias.repositorio || !dependencias.registro) {
    throw new Error('Las dependencias del servicio de actividades son obligatorias.');
  }

  const { repositorio, registro } = dependencias;

  return {
    async crear(usuarioId, cuerpo) {
      validarUsuarioId(usuarioId);
      if (!esObjetoPlano(cuerpo)) {
        throw new ErrorHttp(400, 'Datos incompletos.');
      }

      const { name, elements, previewImg, templateId, category, thumbnailUrl } = cuerpo;
      if (typeof name !== 'string' || name.trim().length === 0 || !Array.isArray(elements)) {
        throw new ErrorHttp(400, 'Datos incompletos.');
      }

      if (
        !esTextoOpcional(previewImg) ||
        !esTextoOpcional(templateId) ||
        !esTextoOpcional(category) ||
        !esTextoOpcional(thumbnailUrl)
      ) {
        throw new ErrorHttp(400, 'Datos inválidos.');
      }

      try {
        const creada = await repositorio.crear({
          usuarioId,
          nombre: name,
          elementos: elements,
          imagenVistaPrevia: previewImg ?? null,
          plantillaId: templateId ?? null,
          categoria: category ?? null,
          urlMiniatura: thumbnailUrl ?? null
        });
        registro.info('Actividad creada', {
          usuarioId,
          actividadId: creada.id,
          estado: 200
        });
        return { success: true, activityId: creada.id, activity: creada };
      } catch (error) {
        if (error instanceof ErrorHttp) {
          throw error;
        }
        registro.error('Fallo al crear actividad', {
          usuarioId,
          estado: 500,
          tipoError: error instanceof Error ? error.name : 'desconocido'
        });
        throw new ErrorHttp(500, 'No se pudo guardar la actividad.');
      }
    },

    async listar(usuarioId) {
      validarUsuarioId(usuarioId);
      try {
        const actividades = await repositorio.listarPorUsuario(usuarioId);
        return { activities: actividades };
      } catch (error) {
        if (error instanceof ErrorHttp) {
          throw error;
        }
        registro.error('Fallo al listar actividades', {
          usuarioId,
          estado: 500,
          tipoError: error instanceof Error ? error.name : 'desconocido'
        });
        throw new ErrorHttp(500, 'No se pudieron cargar las actividades.');
      }
    },

    async obtener(usuarioId, idCrudo) {
      validarUsuarioId(usuarioId);
      const id = parsearIdValido(idCrudo);
      if (id === null) {
        throw new ErrorHttp(404, 'Actividad no encontrada.');
      }

      try {
        const actividad = await repositorio.buscarPorIdYUsuario(id, usuarioId);
        if (!actividad) {
          throw new ErrorHttp(404, 'Actividad no encontrada.');
        }
        return { activity: actividad };
      } catch (error) {
        if (error instanceof ErrorHttp) {
          throw error;
        }
        registro.error('Fallo al obtener actividad', {
          usuarioId,
          actividadId: id,
          estado: 500,
          tipoError: error instanceof Error ? error.name : 'desconocido'
        });
        throw new ErrorHttp(500, 'No se pudo cargar la actividad.');
      }
    },

    async actualizar(usuarioId, idCrudo, cuerpo) {
      validarUsuarioId(usuarioId);
      const id = parsearIdValido(idCrudo);
      if (id === null) {
        throw new ErrorHttp(404, 'Actividad no encontrada.');
      }

      if (!esObjetoPlano(cuerpo)) {
        throw new ErrorHttp(400, 'Datos incompletos.');
      }

      const { name, elements, previewImg } = cuerpo;
      if (typeof name !== 'string' || name.trim().length === 0 || !Array.isArray(elements)) {
        throw new ErrorHttp(400, 'Datos incompletos.');
      }

      if (!esTextoOpcional(previewImg)) {
        throw new ErrorHttp(400, 'Datos inválidos.');
      }

      try {
        const actualizada = await repositorio.actualizar(id, usuarioId, {
          nombre: name,
          elementos: elements,
          imagenVistaPrevia: previewImg ?? null
        });
        if (!actualizada) {
          throw new ErrorHttp(404, 'Actividad no encontrada.');
        }
        registro.info('Actividad actualizada', {
          usuarioId,
          actividadId: id,
          estado: 200
        });
        return { success: true, message: 'Cambios guardados.' };
      } catch (error) {
        if (error instanceof ErrorHttp) {
          throw error;
        }
        registro.error('Fallo al actualizar actividad', {
          usuarioId,
          actividadId: id,
          estado: 500,
          tipoError: error instanceof Error ? error.name : 'desconocido'
        });
        throw new ErrorHttp(500, 'No se pudo actualizar la actividad.');
      }
    },

    async eliminar(usuarioId, idCrudo) {
      validarUsuarioId(usuarioId);
      const id = parsearIdValido(idCrudo);
      if (id === null) {
        throw new ErrorHttp(404, 'Actividad no encontrada.');
      }

      try {
        const eliminada = await repositorio.eliminar(id, usuarioId);
        if (!eliminada) {
          throw new ErrorHttp(404, 'Actividad no encontrada.');
        }
        registro.info('Actividad eliminada', {
          usuarioId,
          actividadId: id,
          estado: 200
        });
        return { success: true };
      } catch (error) {
        if (error instanceof ErrorHttp) {
          throw error;
        }
        registro.error('Fallo al eliminar actividad', {
          usuarioId,
          actividadId: id,
          estado: 500,
          tipoError: error instanceof Error ? error.name : 'desconocido'
        });
        throw new ErrorHttp(500, 'No se pudo eliminar la actividad.');
      }
    }
  };
}
