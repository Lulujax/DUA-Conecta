import { API_BASE_URL } from '$lib/api';
import { registro } from './registro';

export const TAMANO_MAXIMO_IMAGEN = 15 * 1024 * 1024;
export const DIMENSION_MAXIMA_SUBIDA = 1200;
export const LARGO_MAXIMO_SIN_COMPRIMIR = 300_000;

const CALIDAD_IMAGEN = 0.82;
const CLAVE_TOKEN = 'auth_token';

export interface DimensionesImagen {
	width: number;
	height: number;
}

export interface ResultadoImagenSubida {
	url: string;
	width: number;
	height: number;
}

function leerBlobComoDataUrl(blob: Blob): Promise<string> {
	return new Promise((resolve, reject) => {
		const lector = new FileReader();
		lector.onload = () => {
			if (typeof lector.result === 'string' && lector.result.startsWith('data:')) {
				resolve(lector.result);
				return;
			}
			reject(new Error('No se pudo leer la imagen seleccionada.'));
		};
		lector.onerror = () => reject(new Error('Ocurrió un error al leer la imagen.'));
		lector.readAsDataURL(blob);
	});
}

function cargarImagen(origen: string): Promise<HTMLImageElement> {
	return new Promise((resolve, reject) => {
		const imagen = new Image();
		imagen.onload = () => resolve(imagen);
		imagen.onerror = () => reject(new Error('No se pudo cargar la imagen seleccionada.'));
		imagen.src = origen;
	});
}

function comprimir(lienzo: HTMLCanvasElement, tipoMime: string): string {
	const webp = lienzo.toDataURL('image/webp', CALIDAD_IMAGEN);
	if (webp.startsWith('data:image/webp')) {
		return webp;
	}
	const admiteTransparencia = tipoMime !== 'image/jpeg';
	return lienzo.toDataURL(admiteTransparencia ? 'image/png' : 'image/jpeg', CALIDAD_IMAGEN);
}

function reescalarSiExcede(
	imagen: HTMLImageElement,
	urlOriginal: string,
	tipoMime: string
): ResultadoImagenSubida {
	const anchoReal = imagen.naturalWidth || imagen.width;
	const altoReal = imagen.naturalHeight || imagen.height;
	if (!Number.isFinite(anchoReal) || anchoReal <= 0 || !Number.isFinite(altoReal) || altoReal <= 0) {
		throw new Error('La imagen no tiene dimensiones válidas.');
	}
	const cabe = Math.max(anchoReal, altoReal) <= DIMENSION_MAXIMA_SUBIDA;
	if (cabe && urlOriginal.length <= LARGO_MAXIMO_SIN_COMPRIMIR) {
		return { url: urlOriginal, width: anchoReal, height: altoReal };
	}
	const ajustadas = ajustarTamano(anchoReal, altoReal, DIMENSION_MAXIMA_SUBIDA);
	const lienzo = document.createElement('canvas');
	lienzo.width = ajustadas.width;
	lienzo.height = ajustadas.height;
	const contexto = lienzo.getContext('2d');
	if (!contexto) {
		return { url: urlOriginal, width: anchoReal, height: altoReal };
	}
	contexto.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
	const urlReescalada = comprimir(lienzo, tipoMime);
	if (cabe && urlReescalada.length >= urlOriginal.length) {
		return { url: urlOriginal, width: anchoReal, height: altoReal };
	}
	return { url: urlReescalada, width: ajustadas.width, height: ajustadas.height };
}

export function ajustarTamano(ancho: number, alto: number, maximo: number): DimensionesImagen {
	if (!Number.isFinite(ancho) || ancho <= 0 || !Number.isFinite(alto) || alto <= 0) {
		throw new Error('Las dimensiones de la imagen deben ser números positivos.');
	}
	if (!Number.isFinite(maximo) || maximo <= 0) {
		throw new Error('El tamaño máximo permitido debe ser un número positivo.');
	}
	const escala = Math.min(1, maximo / Math.max(ancho, alto));
	return {
		width: Math.max(1, Math.round(ancho * escala)),
		height: Math.max(1, Math.round(alto * escala))
	};
}

export async function leerImagenSubida(archivo: File): Promise<ResultadoImagenSubida> {
	if (!archivo || !(archivo instanceof Blob)) {
		throw new Error('Debes seleccionar un archivo de imagen válido.');
	}
	if (!archivo.type || !archivo.type.startsWith('image/')) {
		throw new Error('Solo se permiten archivos de imagen.');
	}
	if (archivo.size === 0) {
		throw new Error('El archivo de imagen está vacío.');
	}
	if (archivo.size > TAMANO_MAXIMO_IMAGEN) {
		throw new Error('La imagen supera el tamaño máximo permitido de 15 MB.');
	}
	const urlOriginal = await leerBlobComoDataUrl(archivo);
	const imagen = await cargarImagen(urlOriginal);
	return reescalarSiExcede(imagen, urlOriginal, archivo.type);
}

export async function descargarImagenExterna(url: string): Promise<string> {
	if (typeof url !== 'string' || !url.trim()) {
		throw new Error('La dirección de la imagen externa es obligatoria.');
	}
	let urlAnalizada: URL;
	try {
		urlAnalizada = new URL(url);
	} catch {
		throw new Error('La dirección de la imagen externa no es válida.');
	}
	if (urlAnalizada.protocol !== 'http:' && urlAnalizada.protocol !== 'https:') {
		throw new Error('La imagen externa debe usar protocolo HTTP o HTTPS.');
	}

	const headers: Record<string, string> = {};
	const token = typeof localStorage !== 'undefined' ? localStorage.getItem(CLAVE_TOKEN) : null;
	if (token) {
		headers['Authorization'] = `Bearer ${token}`;
	}

	const urlProxy = `${API_BASE_URL}/api/image-proxy?url=${encodeURIComponent(urlAnalizada.toString())}`;
	const respuesta = await fetch(urlProxy, {
		method: 'GET',
		headers,
		credentials: 'include'
	});

	if (!respuesta.ok) {
		registro.aviso('imagen_externa_error', { estado: respuesta.status });
		throw new Error(`No se pudo descargar la imagen externa (código ${respuesta.status}).`);
	}

	const blob = await respuesta.blob();
	return leerBlobComoDataUrl(blob);
}
