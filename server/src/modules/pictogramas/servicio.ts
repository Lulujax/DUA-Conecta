import { ErrorHttp } from '../../shared/errores';
import type { Registro } from '../../shared/registro';
import { esObjetoPlano } from '../../shared/validaciones';
import {
  LIMITE_MAXIMO_PICTOGRAMAS,
  LIMITE_POR_DEFECTO_PICTOGRAMAS,
  type Pictograma,
  type ProveedorPictogramas
} from './proveedor';

const LONGITUD_MAXIMA_BUSQUEDA = 100;
const EXPRESION_LIMITE = /^[1-9]\d?$/;

export interface ConsultaPictogramas {
  busqueda: string;
  limite: number;
}

export interface DependenciasServicioPictogramas {
  proveedor: ProveedorPictogramas;
  registro: Registro;
}

export interface RespuestaPictogramas {
  pictogramas: Pictograma[];
  credito: string;
}

export interface ServicioPictogramas {
  buscar(consulta: unknown): Promise<RespuestaPictogramas>;
}

function leerBusqueda(valor: unknown): string {
  if (typeof valor !== 'string') {
    throw new ErrorHttp(400, 'Escribe una palabra para buscar pictogramas.');
  }
  if (valor.includes('\u0000') || valor.length > LONGITUD_MAXIMA_BUSQUEDA) {
    throw new ErrorHttp(400, 'La búsqueda de pictogramas no es válida.');
  }
  const limpia = valor.trim();
  if (limpia.length === 0) {
    throw new ErrorHttp(400, 'Escribe una palabra para buscar pictogramas.');
  }
  return limpia;
}

function leerLimite(valor: unknown): number {
  if (valor === undefined) {
    return LIMITE_POR_DEFECTO_PICTOGRAMAS;
  }
  if (typeof valor !== 'string' || !EXPRESION_LIMITE.test(valor)) {
    throw new ErrorHttp(400, `El límite debe estar entre 1 y ${LIMITE_MAXIMO_PICTOGRAMAS}.`);
  }
  const numero = Number(valor);
  if (numero < 1 || numero > LIMITE_MAXIMO_PICTOGRAMAS) {
    throw new ErrorHttp(400, `El límite debe estar entre 1 y ${LIMITE_MAXIMO_PICTOGRAMAS}.`);
  }
  return numero;
}

export function leerConsultaPictogramas(consulta: unknown): ConsultaPictogramas {
  if (!esObjetoPlano(consulta)) {
    throw new ErrorHttp(400, 'La consulta de pictogramas no es válida.');
  }
  return {
    busqueda: leerBusqueda(consulta.busqueda),
    limite: leerLimite(consulta.limite)
  };
}

export function crearServicioPictogramas(
  dependencias: DependenciasServicioPictogramas
): ServicioPictogramas {
  if (!dependencias.proveedor || !dependencias.registro) {
    throw new Error('Las dependencias del servicio de pictogramas son obligatorias.');
  }

  const { proveedor, registro } = dependencias;

  return {
    async buscar(consulta) {
      const { busqueda, limite } = leerConsultaPictogramas(consulta);

      try {
        const pictogramas = await proveedor.buscar(busqueda, limite);
        registro.debug('Pictogramas consultados', {
          entregados: pictogramas.length,
          limite
        });
        return {
          pictogramas,
          credito: proveedor.credito
        };
      } catch (error) {
        if (error instanceof ErrorHttp) {
          throw error;
        }
        registro.error('Fallo inesperado al buscar pictogramas', {
          estado: 502,
          tipoError: error instanceof Error ? error.name : 'desconocido'
        });
        throw new ErrorHttp(502, 'El banco de pictogramas no respondió. Inténtalo de nuevo.');
      }
    }
  };
}
