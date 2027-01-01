const AUMENTO_MAXIMO = 4;
const LADO_MINIMO_PANTALLA = 64;
const ESQUINAS_MINIMO_PANTALLA = 44;

function validarZoom(zoom: number): void {
	if (!Number.isFinite(zoom) || zoom <= 0) {
		throw new Error('El acercamiento de la hoja debe ser un número positivo.');
	}
}

export function aumentoManejador(zoom: number): number {
	validarZoom(zoom);
	return Math.min(AUMENTO_MAXIMO, Math.max(1, 1 / zoom));
}

function validarMedida(medida: number): void {
	if (!Number.isFinite(medida) || medida < 0) {
		throw new Error('La medida del elemento no puede ser negativa.');
	}
}

export function cabenTodasLasEsquinas(ancho: number, alto: number, zoom: number): boolean {
	validarZoom(zoom);
	validarMedida(ancho);
	validarMedida(alto);
	return Math.min(ancho, alto) * zoom >= ESQUINAS_MINIMO_PANTALLA;
}

export function cabeManejadorLateral(medida: number, zoom: number): boolean {
	validarZoom(zoom);
	validarMedida(medida);
	return medida * zoom >= LADO_MINIMO_PANTALLA;
}
