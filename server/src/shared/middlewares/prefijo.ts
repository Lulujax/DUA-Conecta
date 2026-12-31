import type { RequestHandler } from 'express';

export const PREFIJO_PUBLICO = '/servidor';

export function quitarPrefijo(url: string, prefijo: string = PREFIJO_PUBLICO): string {
  if (typeof url !== 'string' || !prefijo.startsWith('/')) {
    throw new Error('La dirección y el prefijo son obligatorios.');
  }
  if (url !== prefijo && !url.startsWith(`${prefijo}/`) && !url.startsWith(`${prefijo}?`)) {
    return url;
  }
  const resto = url.slice(prefijo.length);
  return resto.startsWith('/') ? resto : `/${resto}`;
}

export const sinPrefijoPublico: RequestHandler = (req, _res, siguiente) => {
  req.url = quitarPrefijo(req.url);
  siguiente();
};
