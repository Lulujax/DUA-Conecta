export const BYTES_MAXIMOS_GUARDADO = 4 * 1024 * 1024;
export const MENSAJE_HOJA_PESADA =
	'La hoja pesa demasiado para guardarse. Quita o cambia alguna foto.';

export function pesaDemasiado(datos: unknown, maximo: number = BYTES_MAXIMOS_GUARDADO): boolean {
	if (!Number.isFinite(maximo) || maximo <= 0) {
		throw new Error('El peso máximo debe ser un número positivo.');
	}
	return new TextEncoder().encode(JSON.stringify(datos) ?? '').length > maximo;
}
