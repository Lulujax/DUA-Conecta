export const RUTA_PANEL = '/dashboard';
const EXPRESION_RUTA_COMPARTIDA = /^\/compartida\/[A-Za-z0-9_-]{43}$/;

export function rutaDeRegreso(valor: unknown): string {
	if (typeof valor !== 'string') {
		return RUTA_PANEL;
	}
	return EXPRESION_RUTA_COMPARTIDA.test(valor) ? valor : RUTA_PANEL;
}

export function enlaceCuentaConRegreso(
	base: '/login' | '/register',
	volverCrudo: string | null | undefined
): string {
	if (base !== '/login' && base !== '/register') {
		throw new Error('La ruta base debe ser /login o /register.');
	}
	const destino = rutaDeRegreso(volverCrudo);
	if (destino === RUTA_PANEL) {
		return base;
	}
	return `${base}?volver=${destino}`;
}
