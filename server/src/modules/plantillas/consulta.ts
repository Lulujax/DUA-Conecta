import { ErrorHttp } from '../../shared/errores';
import { esObjetoPlano } from '../../shared/validaciones';

export const LIMITE_POR_DEFECTO = 24;
export const LIMITE_MAXIMO = 60;
const PAGINA_MAXIMA = 100000;
const LONGITUD_MAXIMA_TEXTO = 100;
const EXPRESION_ENTERO = /^[1-9]\d{0,5}$/;

export interface ConsultaPlantillas {
  pagina: number;
  limite: number;
  busqueda: string;
  categoria: string;
  soloFavoritas: boolean;
}

function leerEntero(valor: unknown, porDefecto: number, maximo: number, mensaje: string): number {
  if (valor === undefined) {
    return porDefecto;
  }
  if (typeof valor !== 'string' || !EXPRESION_ENTERO.test(valor) || Number(valor) > maximo) {
    throw new ErrorHttp(400, mensaje);
  }
  return Number(valor);
}

function leerTexto(valor: unknown, mensaje: string): string {
  if (valor === undefined) {
    return '';
  }
  if (typeof valor !== 'string' || valor.length > LONGITUD_MAXIMA_TEXTO || valor.includes('\u0000')) {
    throw new ErrorHttp(400, mensaje);
  }
  return valor.trim();
}

function leerSoloFavoritas(valor: unknown): boolean {
  if (valor === undefined || valor === '0') {
    return false;
  }
  if (valor === '1') {
    return true;
  }
  throw new ErrorHttp(400, 'El filtro de favoritas no es válido');
}

export function leerConsultaPlantillas(consulta: unknown): ConsultaPlantillas {
  if (!esObjetoPlano(consulta)) {
    throw new ErrorHttp(400, 'La consulta de plantillas no es válida');
  }

  return {
    pagina: leerEntero(consulta.pagina, 1, PAGINA_MAXIMA, 'El número de página no es válido'),
    limite: leerEntero(
      consulta.limite,
      LIMITE_POR_DEFECTO,
      LIMITE_MAXIMO,
      `La cantidad por página debe estar entre 1 y ${LIMITE_MAXIMO}`
    ),
    busqueda: leerTexto(consulta.busqueda, 'La búsqueda no es válida'),
    categoria: leerTexto(consulta.categoria, 'El área no es válida'),
    soloFavoritas: leerSoloFavoritas(consulta.favoritas)
  };
}
