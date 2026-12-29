import { ErrorHttp } from '../../shared/errores';
import type { Registro } from '../../shared/registro';
import {
  esNumeroOpcional,
  esObjetoPlano,
  esTextoOpcional
} from '../../shared/validaciones';
import type { Proyecto, ProyectoCreado, RepositorioProyectos } from './repositorio';

export interface DependenciasServicioProyectos {
  repositorio: RepositorioProyectos;
  registro: Registro;
}

export interface ServicioProyectos {
  crear(usuarioId: number, cuerpo: unknown): Promise<{ success: true; project: ProyectoCreado }>;
  listar(usuarioId: number): Promise<{ projects: Proyecto[] }>;
}

function validarUsuarioId(usuarioId: number): void {
  if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
    throw new ErrorHttp(401, 'Token inválido o expirado. Vuelve a iniciar sesión.');
  }
}

export function crearServicioProyectos(
  dependencias: DependenciasServicioProyectos
): ServicioProyectos {
  if (!dependencias.repositorio || !dependencias.registro) {
    throw new Error('Las dependencias del servicio de proyectos son obligatorias.');
  }

  const { repositorio, registro } = dependencias;

  return {
    async crear(usuarioId, cuerpo) {
      validarUsuarioId(usuarioId);
      if (!esObjetoPlano(cuerpo)) {
        throw new ErrorHttp(400, 'Datos incompletos.');
      }

      const { name, width, height, elements, thumbnailUrl } = cuerpo;
      if (!Array.isArray(elements)) {
        throw new ErrorHttp(400, 'Datos incompletos.');
      }

      if (
        !esTextoOpcional(name) ||
        !esTextoOpcional(thumbnailUrl) ||
        !esNumeroOpcional(width) ||
        !esNumeroOpcional(height)
      ) {
        throw new ErrorHttp(400, 'Datos inválidos.');
      }

      try {
        const proyecto = await repositorio.crear({
          usuarioId,
          nombre: name ?? null,
          ancho: width ?? null,
          alto: height ?? null,
          elementos: elements,
          urlMiniatura: thumbnailUrl ?? null
        });
        registro.info('Proyecto guardado', {
          usuarioId,
          proyectoId: proyecto.id,
          estado: 200
        });
        return { success: true, project: proyecto };
      } catch (error) {
        if (error instanceof ErrorHttp) {
          throw error;
        }
        registro.error('Fallo al guardar proyecto', {
          usuarioId,
          estado: 500,
          tipoError: error instanceof Error ? error.name : 'desconocido'
        });
        throw new ErrorHttp(500, 'No se pudo guardar el proyecto.');
      }
    },

    async listar(usuarioId) {
      validarUsuarioId(usuarioId);
      try {
        const proyectos = await repositorio.listarPorUsuario(usuarioId);
        return { projects: proyectos };
      } catch (error) {
        if (error instanceof ErrorHttp) {
          throw error;
        }
        registro.error('Fallo al listar proyectos', {
          usuarioId,
          estado: 500,
          tipoError: error instanceof Error ? error.name : 'desconocido'
        });
        throw new ErrorHttp(500, 'Error al cargar proyectos.');
      }
    }
  };
}
