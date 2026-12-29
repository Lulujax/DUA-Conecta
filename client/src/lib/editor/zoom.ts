export const NIVELES_ZOOM = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3] as const;
const MARGEN_COMPARACION = 0.01;

export function siguienteZoom(actual: number, sentido: 'acercar' | 'alejar'): number {
	if (!Number.isFinite(actual) || actual <= 0) {
		throw new Error('El acercamiento actual debe ser un número positivo.');
	}
	if (sentido === 'acercar') {
		return NIVELES_ZOOM.find((nivel) => nivel > actual + MARGEN_COMPARACION) ?? NIVELES_ZOOM[NIVELES_ZOOM.length - 1];
	}
	return [...NIVELES_ZOOM].reverse().find((nivel) => nivel < actual - MARGEN_COMPARACION) ?? NIVELES_ZOOM[0];
}
