import { ErrorHttp } from '../../shared/errores';
import type { Registro } from '../../shared/registro';
import { parsearIdValido } from '../../shared/validaciones';
import type { RepositorioPlantillas } from '../plantillas/repositorio';
import type { RepositorioFavoritas } from './repositorio';

export interface DependenciasServicioFavoritas {
  repositorio: RepositorioFavoritas;
  repositorioPlantillas: Pick<RepositorioPlantillas, 'buscarPorId'>;
  registro: Registro;
}

export interface ServicioFavoritas {
  listarIds(usuarioId: number): Promise<{ ids: number[] }>;
  agregar(usuarioId: number, plantillaIdCrudo: unknown): Promise<{ ok: true }>;
  quitar(usuarioId: number, plantillaIdCrudo: unknown): Promise<{ ok: true }>;
}

function validarUsuarioId(usuarioId: number): void {
  if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
    throw new ErrorHttp(401, 'Token inválido o expirado. Vuelve a iniciar sesión.');
  }
}

export function crearServicioFavoritas(
  dependencias: DependenciasServicioFavoritas
): ServicioFavoritas {
  if (!dependencias.repositorio || !dependencias.repositorioPlantillas || !dependencias.registro) {
    throw new Error('Las dependencias del servicio de favoritas son obligatorias.');
  }

  const { repositorio, repositorioPlantillas, registro } = dependencias;

  async function exigirPlantillaExistente(plantillaIdCrudo: unknown): Promise<number> {
    const plantillaId = parsearIdValido(plantillaIdCrudo);
    if (plantillaId === null) {
      throw new ErrorHttp(404, 'Plantilla no encontrada.');
    }
    const plantilla = await repositorioPlantillas.buscarPorId(plantillaId);
    if (!plantilla) {
      throw new ErrorHttp(404, 'Plantilla no encontrada.');
    }
    return plantillaId;
  }

  return {
    async listarIds(usuarioId) {
      validarUsuarioId(usuarioId);
      try {
        const ids = await repositorio.listarIdsPorUsuario(usuarioId);
        return { ids };
      } catch (error) {
        if (error instanceof ErrorHttp) {
          throw error;
        }
        registro.error('Fallo al listar plantillas favoritas', {
          usuarioId,
          estado: 500,
          tipoError: error instanceof Error ? error.name : 'desconocido'
        });
        throw new ErrorHttp(500, 'No se pudieron cargar las plantillas favoritas.');
      }
    },

    async agregar(usuarioId, plantillaIdCrudo) {
      validarUsuarioId(usuarioId);
      try {
        const plantillaId = await exigirPlantillaExistente(plantillaIdCrudo);
        await repositorio.agregar(usuarioId, plantillaId);
        registro.info('Plantilla agregada a favoritas', {
          usuarioId,
          plantillaId,
          estado: 200
        });
        return { ok: true };
      } catch (error) {
        if (error instanceof ErrorHttp) {
          throw error;
        }
        registro.error('Fallo al agregar plantilla favorita', {
          usuarioId,
          estado: 500,
          tipoError: error instanceof Error ? error.name : 'desconocido'
        });
        throw new ErrorHttp(500, 'No se pudo guardar la plantilla favorita.');
      }
    },

    async quitar(usuarioId, plantillaIdCrudo) {
      validarUsuarioId(usuarioId);
      try {
        const plantillaId = await exigirPlantillaExistente(plantillaIdCrudo);
        await repositorio.quitar(usuarioId, plantillaId);
        registro.info('Plantilla quitada de favoritas', {
          usuarioId,
          plantillaId,
          estado: 200
        });
        return { ok: true };
      } catch (error) {
        if (error instanceof ErrorHttp) {
          throw error;
        }
        registro.error('Fallo al quitar plantilla favorita', {
          usuarioId,
          estado: 500,
          tipoError: error instanceof Error ? error.name : 'desconocido'
        });
        throw new ErrorHttp(500, 'No se pudo quitar la plantilla favorita.');
      }
    }
  };
}
