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

export const LONGITUD_MAXIMA_NOMBRE_ACTIVIDAD = 200;
export const PRESUPUESTO_VISTAS_PREVIAS = 3_000_000;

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
  duplicar(usuarioId: number, idCrudo: unknown): Promise<{ activity: ActividadCreada }>;
}

export function recortarNombreActividad(nombre: string): string {
  if (typeof nombre !== 'string') {
    throw new Error('El nombre de la actividad debe ser texto.');
  }
  const limpio = nombre.trim();
  if (limpio.length === 0) {
    return 'Actividad sin título';
  }
  return limpio.slice(0, LONGITUD_MAXIMA_NOMBRE_ACTIVIDAD).trimEnd();
}

export function construirNombreCopia(nombreOriginal: string): string {
  if (typeof nombreOriginal !== 'string') {
    throw new Error('El nombre original de la actividad debe ser texto.');
  }
  const base = `Copia de ${nombreOriginal.trim()}`;
  return base.slice(0, LONGITUD_MAXIMA_NOMBRE_ACTIVIDAD).trimEnd();
}

export function limitarVistasPrevias<T extends { preview_img: string | null }>(
  actividades: readonly T[],
  presupuesto: number = PRESUPUESTO_VISTAS_PREVIAS
): T[] {
  if (!Number.isFinite(presupuesto) || presupuesto < 0) {
    throw new Error('El presupuesto de vistas previas no puede ser negativo.');
  }
  let usado = 0;
  return actividades.map((actividad) => {
    usado += actividad.preview_img?.length ?? 0;
    return usado > presupuesto ? { ...actividad, preview_img: null } : actividad;
  });
}

function validarUsuarioId(usuarioId: number): void {
  if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
    throw new ErrorHttp(401, 'Token inválido o expirado. Vuelve a iniciar sesión.');
  }
}

function validarLongitudNombre(nombre: string): void {
  if (nombre.length > LONGITUD_MAXIMA_NOMBRE_ACTIVIDAD) {
    throw new ErrorHttp(
      400,
      `El nombre de la actividad no puede superar los ${LONGITUD_MAXIMA_NOMBRE_ACTIVIDAD} caracteres.`
    );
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
      validarLongitudNombre(name);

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
        return { activities: limitarVistasPrevias(actividades) };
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
      validarLongitudNombre(name);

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
    },

    async duplicar(usuarioId, idCrudo) {
      validarUsuarioId(usuarioId);
      const id = parsearIdValido(idCrudo);
      if (id === null) {
        throw new ErrorHttp(404, 'Actividad no encontrada.');
      }

      try {
        const original = await repositorio.buscarPorIdYUsuario(id, usuarioId);
        if (!original) {
          throw new ErrorHttp(404, 'Actividad no encontrada.');
        }

        const creada = await repositorio.crear({
          usuarioId,
          nombre: construirNombreCopia(original.name),
          elementos: structuredClone(original.elements),
          imagenVistaPrevia: original.preview_img,
          plantillaId: original.template_id,
          categoria: original.category,
          urlMiniatura: original.thumbnail_url
        });

        registro.info('Actividad duplicada', {
          usuarioId,
          actividadOriginalId: id,
          actividadId: creada.id,
          estado: 201
        });
        return { activity: creada };
      } catch (error) {
        if (error instanceof ErrorHttp) {
          throw error;
        }
        registro.error('Fallo al duplicar actividad', {
          usuarioId,
          actividadId: id,
          estado: 500,
          tipoError: error instanceof Error ? error.name : 'desconocido'
        });
        throw new ErrorHttp(500, 'No se pudo duplicar la actividad.');
      }
    }
  };
}
