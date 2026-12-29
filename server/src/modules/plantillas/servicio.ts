import { ErrorHttp } from '../../shared/errores';
import type { Registro } from '../../shared/registro';
import { parsearIdValido } from '../../shared/validaciones';
import { leerConsultaPlantillas } from './consulta';
import type { Plantilla, RepositorioPlantillas, ResumenPlantilla } from './repositorio';

export interface DependenciasServicioPlantillas {
  repositorio: RepositorioPlantillas;
  registro: Registro;
}

export interface RespuestaPlantillas {
  templates: ResumenPlantilla[];
  total: number;
  pagina: number;
  limite: number;
}

export interface ServicioPlantillas {
  listar(consulta: unknown, usuarioId?: number): Promise<RespuestaPlantillas>;
  obtenerPorId(idCrudo: unknown): Promise<{ template: Plantilla }>;
}

export function crearServicioPlantillas(
  dependencias: DependenciasServicioPlantillas
): ServicioPlantillas {
  if (!dependencias.repositorio || !dependencias.registro) {
    throw new Error('Las dependencias del servicio de plantillas son obligatorias.');
  }

  const { repositorio, registro } = dependencias;

  return {
    async listar(consulta, usuarioId) {
      const { pagina, limite, busqueda, categoria, soloFavoritas } =
        leerConsultaPlantillas(consulta);

      if (soloFavoritas && (usuarioId === undefined || !Number.isInteger(usuarioId) || usuarioId <= 0)) {
        throw new ErrorHttp(401, 'Token inválido o expirado. Vuelve a iniciar sesión.');
      }

      try {
        const { plantillas, total } = await repositorio.listar({
          busqueda,
          categoria,
          limite,
          salto: (pagina - 1) * limite,
          usuarioFavoritasId: soloFavoritas ? usuarioId : undefined
        });
        registro.debug('Plantillas listadas', {
          pagina,
          limite,
          total,
          entregadas: plantillas.length,
          conBusqueda: busqueda.length > 0,
          soloFavoritas
        });
        return { templates: plantillas, total, pagina, limite };
      } catch (error) {
        if (error instanceof ErrorHttp) {
          throw error;
        }
        registro.error('Fallo al listar plantillas', {
          estado: 500,
          tipoError: error instanceof Error ? error.name : 'desconocido'
        });
        throw new ErrorHttp(500, 'No se pudieron cargar las plantillas');
      }
    },

    async obtenerPorId(idCrudo) {
      const id = parsearIdValido(idCrudo);
      if (id === null) {
        throw new ErrorHttp(404, 'Plantilla no encontrada');
      }

      try {
        const plantilla = await repositorio.buscarPorId(id);
        if (!plantilla) {
          throw new ErrorHttp(404, 'Plantilla no encontrada');
        }
        return { template: plantilla };
      } catch (error) {
        if (error instanceof ErrorHttp) {
          throw error;
        }
        registro.error('Fallo al obtener plantilla', {
          plantillaId: id,
          estado: 500,
          tipoError: error instanceof Error ? error.name : 'desconocido'
        });
        throw new ErrorHttp(500, 'No se pudo cargar la plantilla');
      }
    }
  };
}
