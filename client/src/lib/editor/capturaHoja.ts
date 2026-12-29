import { descargarImagenExterna } from './imagenes';
import { registro } from './registro';

export class ErrorImagenes extends Error {
	readonly cantidad: number;

	constructor(cantidad: number) {
		if (!Number.isInteger(cantidad) || cantidad < 1) {
			throw new Error('La cantidad de imágenes fallidas debe ser un entero positivo.');
		}
		const mensaje =
			cantidad === 1
				? 'No se pudo cargar 1 imagen externa para la exportación.'
				: `No se pudieron cargar ${cantidad} imágenes externas para la exportación.`;
		super(mensaje);
		this.name = 'ErrorImagenes';
		this.cantidad = cantidad;
	}
}

interface RestauracionEstilo {
	elemento: HTMLElement;
	estiloOriginal: string | null;
}

interface RestauracionOrigen {
	imagen: HTMLImageElement;
	origenOriginal: string;
}

function esImagenExterna(src: string): boolean {
	if (!/^https?:\/\//i.test(src)) {
		return false;
	}
	try {
		const url = new URL(src);
		const origenActual =
			typeof window !== 'undefined' && window.location ? window.location.origin : '';
		return url.origin !== origenActual;
	} catch {
		return false;
	}
}

function esperarCargaImagen(imagen: HTMLImageElement): Promise<void> {
	if (typeof imagen.decode === 'function') {
		return imagen.decode().catch(() => {
			if (imagen.complete && imagen.naturalWidth > 0) {
				return;
			}
			throw new Error('No se pudo decodificar la imagen.');
		});
	}
	return Promise.resolve();
}

function quitarTransformAncestros(contenedor: HTMLElement): RestauracionEstilo[] {
	const restauraciones: RestauracionEstilo[] = [];
	let actual: HTMLElement | null = contenedor.parentElement;
	while (actual && actual !== document.body && actual !== document.documentElement) {
		const transformEnLinea = actual.style.transform;
		const transformCalculada =
			typeof window !== 'undefined' && typeof window.getComputedStyle === 'function'
				? window.getComputedStyle(actual).transform
				: '';
		const tieneTransform =
			Boolean(transformEnLinea && transformEnLinea !== 'none') ||
			Boolean(transformCalculada && transformCalculada !== 'none');
		if (tieneTransform) {
			restauraciones.push({
				elemento: actual,
				estiloOriginal: actual.getAttribute('style')
			});
			actual.style.transition = 'none';
			actual.style.transform = 'none';
		}
		actual = actual.parentElement;
	}
	return restauraciones;
}

function ajustarContainImagenes(contenedor: HTMLElement): RestauracionEstilo[] {
	const restauraciones: RestauracionEstilo[] = [];
	const imagenes = contenedor.querySelectorAll<HTMLImageElement>('img');
	for (const imagen of imagenes) {
		if (imagen.hasAttribute('data-recortada')) {
			continue;
		}
		const estiloComputado =
			typeof window !== 'undefined' && typeof window.getComputedStyle === 'function'
				? window.getComputedStyle(imagen)
				: null;
		const usaContain =
			estiloComputado?.objectFit === 'contain' ||
			imagen.style.objectFit === 'contain' ||
			imagen.classList.contains('image-content');
		if (!usaContain) {
			continue;
		}
		const cajaAncho = imagen.clientWidth || parseFloat(estiloComputado?.width || '0') || 0;
		const cajaAlto = imagen.clientHeight || parseFloat(estiloComputado?.height || '0') || 0;
		const naturalAncho = imagen.naturalWidth;
		const naturalAlto = imagen.naturalHeight;
		if (cajaAncho <= 0 || cajaAlto <= 0 || naturalAncho <= 0 || naturalAlto <= 0) {
			continue;
		}
		const escala = Math.min(cajaAncho / naturalAncho, cajaAlto / naturalAlto);
		const anchoContenido = naturalAncho * escala;
		const altoContenido = naturalAlto * escala;
		const margenIzquierdo = (cajaAncho - anchoContenido) / 2;
		const margenSuperior = (cajaAlto - altoContenido) / 2;

		restauraciones.push({
			elemento: imagen,
			estiloOriginal: imagen.getAttribute('style')
		});
		imagen.style.width = `${anchoContenido}px`;
		imagen.style.height = `${altoContenido}px`;
		imagen.style.marginLeft = `${margenIzquierdo}px`;
		imagen.style.marginTop = `${margenSuperior}px`;
		imagen.style.objectFit = 'fill';
	}
	return restauraciones;
}

function restaurarEstilos(restauraciones: RestauracionEstilo[]): void {
	for (const { elemento, estiloOriginal } of restauraciones) {
		if (estiloOriginal === null) {
			elemento.removeAttribute('style');
		} else {
			elemento.setAttribute('style', estiloOriginal);
		}
	}
}

function restaurarOrigenes(restauraciones: RestauracionOrigen[]): void {
	for (const { imagen, origenOriginal } of restauraciones) {
		imagen.setAttribute('src', origenOriginal);
	}
}

export async function conHojaPreparada<T>(
	contenedor: HTMLElement,
	accion: (contenedor: HTMLElement) => Promise<T>,
	descargar: (url: string) => Promise<string> = descargarImagenExterna
): Promise<T> {
	if (!contenedor || !(contenedor instanceof HTMLElement)) {
		throw new Error('El contenedor de la hoja no es válido.');
	}
	if (typeof accion !== 'function') {
		throw new Error('La acción de captura debe ser una función.');
	}
	if (typeof descargar !== 'function') {
		throw new Error('La función de descarga de imágenes no es válida.');
	}

	const origenesARestaurar: RestauracionOrigen[] = [];
	let estilosImagenesARestaurar: RestauracionEstilo[] = [];
	let ancestrosARestaurar: RestauracionEstilo[] = [];

	try {
		ancestrosARestaurar = quitarTransformAncestros(contenedor);

		const imagenesExternas = Array.from(contenedor.querySelectorAll<HTMLImageElement>('img')).filter(
			(imagen) => {
				const src = imagen.getAttribute('src') || '';
				return esImagenExterna(src);
			}
		);

		if (imagenesExternas.length > 0) {
			const resultados = await Promise.allSettled(
				imagenesExternas.map(async (imagen) => {
					const origenOriginal = imagen.getAttribute('src') || '';
					const dataUrl = await descargar(origenOriginal);
					origenesARestaurar.push({ imagen, origenOriginal });
					imagen.setAttribute('src', dataUrl);
					await esperarCargaImagen(imagen);
				})
			);

			const fallidas = resultados.filter((resultado) => resultado.status === 'rejected').length;
			if (fallidas > 0) {
				registro.error('captura_hoja_imagenes_fallidas', { cantidad: fallidas });
				throw new ErrorImagenes(fallidas);
			}
		}

		estilosImagenesARestaurar = ajustarContainImagenes(contenedor);
		return await accion(contenedor);
	} finally {
		restaurarEstilos(estilosImagenesARestaurar);
		restaurarOrigenes(origenesARestaurar);
		restaurarEstilos(ancestrosARestaurar);
	}
}
