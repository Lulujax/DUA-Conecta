import { ErrorHttp } from '../../shared/errores';
import type { Registro } from '../../shared/registro';

export interface ResultadoImagen {
  webformatURL: string;
  previewURL: string;
  tags: string;
}

export interface RespuestaProxyImagen {
  buffer: Buffer;
  tipoContenido: string;
}

export interface OpcionesFetch {
  headers?: Record<string, string>;
  redirect?: 'follow' | 'error' | 'manual';
  signal?: AbortSignal;
}

export type FuncionFetch = (
  entrada: string | URL,
  opciones?: OpcionesFetch
) => Promise<Response>;

export interface ConfiguracionProveedoresImagenes {
  clavePixabay?: string;
  clavePexels?: string;
  registro: Registro;
  funcionFetch?: FuncionFetch;
}

export interface ProveedoresImagenes {
  hayProveedorConfigurado(): boolean;
  buscarImagenes(consulta: string): Promise<ResultadoImagen[]>;
  descargarImagenProxy(urlCruda: string): Promise<RespuestaProxyImagen>;
}

interface HitPixabay {
  webformatURL?: unknown;
  previewURL?: unknown;
  tags?: unknown;
}

interface FotoPexels {
  src?: {
    large2x?: unknown;
    large?: unknown;
    medium?: unknown;
    small?: unknown;
  };
  alt?: unknown;
}

const DOMINIOS_PERMITIDOS = ['pixabay.com', 'pexels.com'];
const HOSTS_EXACTOS_PERMITIDOS = ['static.arasaac.org'];
const ESTADOS_REDIRECCION = new Set([301, 302, 303, 307, 308]);
const MAXIMO_REDIRECCIONES = 3;
const MAXIMO_BYTES_IMAGEN = 15 * 1024 * 1024;
const TIEMPO_ESPERA_PROXY_MS = 10000;
const LONGITUD_MINIMA_CLAVE = 10;

function esClaveValida(clave: string | undefined): clave is string {
  return typeof clave === 'string' && clave.length >= LONGITUD_MINIMA_CLAVE;
}

function esHostPermitido(url: URL): boolean {
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    return false;
  }
  const host = url.hostname.toLowerCase();
  if (HOSTS_EXACTOS_PERMITIDOS.includes(host)) {
    return true;
  }
  return DOMINIOS_PERMITIDOS.some(
    (permitido) => host === permitido || host.endsWith(`.${permitido}`)
  );
}

function parsearYValidarUrl(urlCruda: string, urlBase?: URL): URL {
  let urlAnalizada: URL;
  try {
    urlAnalizada = urlBase ? new URL(urlCruda, urlBase) : new URL(urlCruda);
  } catch {
    if (urlBase) {
      throw new ErrorHttp(502, 'No se pudo cargar la imagen.');
    }
    throw new ErrorHttp(400, 'URL inválida.');
  }

  if (!esHostPermitido(urlAnalizada)) {
    throw new ErrorHttp(403, 'Host no permitido.');
  }
  return urlAnalizada;
}

async function leerBufferConLimite(respuesta: Response, maximoBytes: number): Promise<Buffer> {
  if (respuesta.body) {
    const lector = respuesta.body.getReader();
    const fragmentos: Uint8Array[] = [];
    let totalBytes = 0;

    try {
      while (true) {
        const { done, value } = await lector.read();
        if (done) {
          break;
        }
        if (value) {
          totalBytes += value.byteLength;
          if (totalBytes > maximoBytes) {
            await lector.cancel();
            throw new ErrorHttp(413, 'La imagen supera el tamaño máximo permitido.');
          }
          fragmentos.push(value);
        }
      }
    } finally {
      lector.releaseLock();
    }

    return Buffer.concat(fragmentos);
  }

  const arreglo = await respuesta.arrayBuffer();
  if (arreglo.byteLength > maximoBytes) {
    throw new ErrorHttp(413, 'La imagen supera el tamaño máximo permitido.');
  }
  return Buffer.from(arreglo);
}

function mapearHitsPixabay(datos: unknown): ResultadoImagen[] {
  if (typeof datos !== 'object' || datos === null) {
    return [];
  }
  const hits = (datos as { hits?: unknown }).hits;
  if (!Array.isArray(hits)) {
    return [];
  }
  return hits.map((item) => {
    const hit = item as HitPixabay;
    return {
      webformatURL: typeof hit.webformatURL === 'string' ? hit.webformatURL : '',
      previewURL: typeof hit.previewURL === 'string' ? hit.previewURL : '',
      tags: typeof hit.tags === 'string' ? hit.tags : ''
    };
  });
}

function mapearFotosPexels(datos: unknown): ResultadoImagen[] {
  if (typeof datos !== 'object' || datos === null) {
    return [];
  }
  const photos = (datos as { photos?: unknown }).photos;
  if (!Array.isArray(photos)) {
    return [];
  }
  return photos.map((item) => {
    const foto = item as FotoPexels;
    const origen = foto.src ?? {};
    const webformat = origen.large2x || origen.large || origen.medium;
    const preview = origen.small || origen.medium;
    return {
      webformatURL: typeof webformat === 'string' ? webformat : '',
      previewURL: typeof preview === 'string' ? preview : '',
      tags: typeof foto.alt === 'string' ? foto.alt : ''
    };
  });
}

export function crearProveedoresImagenes(
  configuracion: ConfiguracionProveedoresImagenes
): ProveedoresImagenes {
  if (!configuracion || !configuracion.registro) {
    throw new Error('La configuración y el registro son obligatorios para los proveedores de imágenes.');
  }

  const { clavePixabay, clavePexels, registro } = configuracion;
  const funcionFetch: FuncionFetch =
    configuracion.funcionFetch ?? ((entrada, opciones) => fetch(entrada, opciones));

  return {
    hayProveedorConfigurado() {
      return esClaveValida(clavePixabay) || esClaveValida(clavePexels);
    },

    async buscarImagenes(consulta) {
      let huboFalla = false;
      if (esClaveValida(clavePixabay)) {
        try {
          const url = `https://pixabay.com/api/?key=${clavePixabay}&q=${encodeURIComponent(consulta)}&image_type=photo&safesearch=true&per_page=20`;
          const respuesta = await funcionFetch(url);
          if (!respuesta.ok) {
            throw new Error('El proveedor de imágenes respondió con un error.');
          }
          const datos: unknown = await respuesta.json();
          const resultados = mapearHitsPixabay(datos);
          if (resultados.length > 0) {
            return resultados;
          }
        } catch (error) {
          huboFalla = true;
          registro.warn('Fallo al consultar Pixabay', {
            proveedor: 'pixabay',
            tipoError: error instanceof Error ? error.name : 'desconocido'
          });
        }
      }

      if (esClaveValida(clavePexels)) {
        try {
          const url = `https://api.pexels.com/v1/search?query=${encodeURIComponent(consulta)}&per_page=20&orientation=landscape`;
          const respuesta = await funcionFetch(url, {
            headers: { Authorization: clavePexels }
          });
          if (!respuesta.ok) {
            throw new Error('El proveedor de imágenes respondió con un error.');
          }
          const datos: unknown = await respuesta.json();
          return mapearFotosPexels(datos);
        } catch (error) {
          huboFalla = true;
          registro.warn('Fallo al consultar Pexels', {
            proveedor: 'pexels',
            tipoError: error instanceof Error ? error.name : 'desconocido'
          });
        }
      }

      if (huboFalla) {
        throw new ErrorHttp(502, 'El buscador de imágenes no respondió. Inténtalo de nuevo.');
      }
      return [];
    },

    async descargarImagenProxy(urlCruda) {
      let urlActual = parsearYValidarUrl(urlCruda);

      try {
        for (let saltos = 0; saltos <= MAXIMO_REDIRECCIONES; saltos += 1) {
          const respuesta = await funcionFetch(urlActual.toString(), {
            redirect: 'manual',
            signal: AbortSignal.timeout(TIEMPO_ESPERA_PROXY_MS)
          });

          if (ESTADOS_REDIRECCION.has(respuesta.status)) {
            const ubicacion = respuesta.headers.get('location');
            if (!ubicacion) {
              throw new ErrorHttp(502, 'No se pudo cargar la imagen.');
            }
            if (saltos >= MAXIMO_REDIRECCIONES) {
              throw new ErrorHttp(502, 'Demasiadas redirecciones al cargar la imagen.');
            }
            urlActual = parsearYValidarUrl(ubicacion, urlActual);
            continue;
          }

          if (!respuesta.ok) {
            const estadoError =
              respuesta.status >= 400 && respuesta.status <= 599 ? respuesta.status : 502;
            throw new ErrorHttp(estadoError, 'No se pudo cargar la imagen.');
          }

          const tipoContenido = respuesta.headers.get('content-type') || '';
          if (!tipoContenido.toLowerCase().startsWith('image/')) {
            throw new ErrorHttp(415, 'El recurso solicitado no es una imagen válida.');
          }

          const longitudCabecera = respuesta.headers.get('content-length');
          if (longitudCabecera !== null) {
            const longitudDeclarada = Number(longitudCabecera);
            if (Number.isFinite(longitudDeclarada) && longitudDeclarada > MAXIMO_BYTES_IMAGEN) {
              throw new ErrorHttp(413, 'La imagen supera el tamaño máximo permitido.');
            }
          }

          const buffer = await leerBufferConLimite(respuesta, MAXIMO_BYTES_IMAGEN);
          return { buffer, tipoContenido };
        }

        throw new ErrorHttp(502, 'Demasiadas redirecciones al cargar la imagen.');
      } catch (error) {
        if (error instanceof ErrorHttp) {
          throw error;
        }
        registro.error('Fallo en proxy de imagen', {
          estado: 502,
          tipoError: error instanceof Error ? error.name : 'desconocido'
        });
        throw new ErrorHttp(502, 'No se pudo cargar la imagen.');
      }
    }
  };
}
