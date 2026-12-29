import { ErrorHttp } from '../../shared/errores';
import type { Registro } from '../../shared/registro';
import { esObjetoPlano } from '../../shared/validaciones';
import type { FuncionFetch } from '../imagenes/proveedores';

export const CREDITO_ARASAAC =
  'Pictogramas: Sergio Palao. Origen: ARASAAC (arasaac.org). Licencia: CC BY-NC-SA. Propiedad: Gobierno de Aragón.';

export const LIMITE_POR_DEFECTO_PICTOGRAMAS = 24;
export const LIMITE_MAXIMO_PICTOGRAMAS = 48;

const TIEMPO_ESPERA_DEFECTO_MS = 8000;
const MAXIMO_ENTRADAS_CACHE_DEFECTO = 200;
const TTL_CACHE_DEFECTO_MS = 10 * 60 * 1000;
const URL_BUSQUEDA_ARASAAC = 'https://api.arasaac.org/api/pictograms/es/search/';

export interface Pictograma {
  id: number;
  palabra: string;
  url: string;
}

export interface ProveedorPictogramas {
  readonly credito: string;
  buscar(texto: string, limite: number): Promise<Pictograma[]>;
}

export interface OpcionesProveedorArasaac {
  registro: Registro;
  funcionFetch?: FuncionFetch;
  tiempoEsperaMs?: number;
  maximoEntradasCache?: number;
  ttlCacheMs?: number;
  ahora?: () => number;
}

interface EntradaCache {
  pictogramas: Pictograma[];
  expiraEn: number;
}

function construirUrlPictograma(id: number): string {
  return `https://static.arasaac.org/pictograms/${id}/${id}_500.png`;
}

function extraerPalabraClave(palabrasClave: unknown, respaldo: string): string | null {
  if (!Array.isArray(palabrasClave)) {
    return null;
  }
  for (const entrada of palabrasClave) {
    if (esObjetoPlano(entrada) && typeof entrada.keyword === 'string') {
      const limpia = entrada.keyword.trim();
      if (limpia.length > 0) {
        return limpia;
      }
    }
  }
  return respaldo;
}

function parsearElementoArasaac(elemento: unknown, respaldo: string): Pictograma | null {
  if (!esObjetoPlano(elemento)) {
    return null;
  }
  const id = elemento._id;
  if (typeof id !== 'number' || !Number.isInteger(id) || id <= 0) {
    return null;
  }
  const palabra = extraerPalabraClave(elemento.keywords, respaldo);
  if (palabra === null) {
    return null;
  }
  return {
    id,
    palabra,
    url: construirUrlPictograma(id)
  };
}

function parsearRespuestaArasaac(datos: unknown, textoRespaldo: string): Pictograma[] {
  if (!Array.isArray(datos)) {
    throw new ErrorHttp(502, 'El banco de pictogramas devolvió una respuesta inválida.');
  }

  const pictogramas: Pictograma[] = [];
  const idsVistos = new Set<number>();

  for (const elemento of datos) {
    const pictograma = parsearElementoArasaac(elemento, textoRespaldo);
    if (!pictograma || idsVistos.has(pictograma.id)) {
      continue;
    }
    idsVistos.add(pictograma.id);
    pictogramas.push(pictograma);
    if (pictogramas.length >= LIMITE_MAXIMO_PICTOGRAMAS) {
      break;
    }
  }

  if (datos.length > 0 && pictogramas.length === 0) {
    throw new ErrorHttp(502, 'El banco de pictogramas devolvió una respuesta inválida.');
  }

  return pictogramas;
}

function validarEnteroPositivo(valor: number, nombre: string): void {
  if (!Number.isInteger(valor) || valor <= 0) {
    throw new Error(`${nombre} debe ser un número entero positivo.`);
  }
}

export function crearProveedorArasaac(opciones: OpcionesProveedorArasaac): ProveedorPictogramas {
  if (!opciones || !opciones.registro) {
    throw new Error('El registro es obligatorio para el proveedor de pictogramas.');
  }

  const tiempoEsperaMs = opciones.tiempoEsperaMs ?? TIEMPO_ESPERA_DEFECTO_MS;
  const maximoEntradasCache = opciones.maximoEntradasCache ?? MAXIMO_ENTRADAS_CACHE_DEFECTO;
  const ttlCacheMs = opciones.ttlCacheMs ?? TTL_CACHE_DEFECTO_MS;
  validarEnteroPositivo(tiempoEsperaMs, 'El tiempo de espera');
  validarEnteroPositivo(maximoEntradasCache, 'El tamaño máximo de memoria temporal');
  validarEnteroPositivo(ttlCacheMs, 'La vigencia de memoria temporal');

  const { registro } = opciones;
  const funcionFetch: FuncionFetch =
    opciones.funcionFetch ?? ((entrada, init) => fetch(entrada, init));
  const ahora = opciones.ahora ?? (() => Date.now());
  const cache = new Map<string, EntradaCache>();

  function leerCache(clave: string): Pictograma[] | null {
    const entrada = cache.get(clave);
    if (!entrada) {
      return null;
    }
    if (ahora() > entrada.expiraEn) {
      cache.delete(clave);
      return null;
    }
    cache.delete(clave);
    cache.set(clave, entrada);
    return entrada.pictogramas;
  }

  function guardarCache(clave: string, pictogramas: Pictograma[]): void {
    if (cache.has(clave)) {
      cache.delete(clave);
    }
    while (cache.size >= maximoEntradasCache) {
      const claveAntigua = cache.keys().next().value;
      if (claveAntigua === undefined) {
        break;
      }
      cache.delete(claveAntigua);
    }
    cache.set(clave, {
      pictogramas,
      expiraEn: ahora() + ttlCacheMs
    });
  }

  return {
    credito: CREDITO_ARASAAC,

    async buscar(texto, limite) {
      if (typeof texto !== 'string' || texto.trim().length === 0) {
        throw new ErrorHttp(400, 'Escribe una palabra para buscar pictogramas.');
      }
      if (!Number.isInteger(limite) || limite < 1 || limite > LIMITE_MAXIMO_PICTOGRAMAS) {
        throw new ErrorHttp(400, `El límite debe estar entre 1 y ${LIMITE_MAXIMO_PICTOGRAMAS}.`);
      }

      const textoLimpio = texto.trim();
      const claveCache = textoLimpio.toLowerCase();
      const enCache = leerCache(claveCache);
      if (enCache !== null) {
        return enCache.slice(0, limite);
      }

      const url = `${URL_BUSQUEDA_ARASAAC}${encodeURIComponent(textoLimpio)}`;

      try {
        const respuesta = await funcionFetch(url, {
          signal: AbortSignal.timeout(tiempoEsperaMs)
        });

        if (respuesta.status === 404) {
          guardarCache(claveCache, []);
          return [];
        }

        if (!respuesta.ok) {
          registro.warn('Error del banco de pictogramas', {
            proveedor: 'arasaac',
            estado: respuesta.status
          });
          throw new ErrorHttp(502, 'El banco de pictogramas no respondió. Inténtalo de nuevo.');
        }

        let datos: unknown;
        try {
          datos = await respuesta.json();
        } catch {
          registro.warn('Respuesta JSON inválida en banco de pictogramas', {
            proveedor: 'arasaac',
            estado: 502
          });
          throw new ErrorHttp(502, 'El banco de pictogramas devolvió una respuesta inválida.');
        }

        const pictogramas = parsearRespuestaArasaac(datos, textoLimpio);
        guardarCache(claveCache, pictogramas);
        return pictogramas.slice(0, limite);
      } catch (error) {
        if (error instanceof ErrorHttp) {
          throw error;
        }
        registro.warn('Fallo al consultar pictogramas', {
          proveedor: 'arasaac',
          estado: 502,
          tipoError: error instanceof Error ? error.name : 'desconocido'
        });
        throw new ErrorHttp(502, 'El banco de pictogramas no respondió. Inténtalo de nuevo.');
      }
    }
  };
}
