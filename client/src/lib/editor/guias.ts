import type { Caja } from './geometria';
import { ALTO_HOJA, ANCHO_HOJA } from './tipos';

export interface ResultadoGuias {
	dx: number;
	dy: number;
	vertical: number | null;
	horizontal: number | null;
}

const REFERENCIAS_HOJA_X = [0, ANCHO_HOJA / 2, ANCHO_HOJA];
const REFERENCIAS_HOJA_Y = [0, ALTO_HOJA / 2, ALTO_HOJA];

function validarCaja(caja: Caja, nombre: string): void {
	if (
		!caja ||
		!Number.isFinite(caja.x) ||
		!Number.isFinite(caja.y) ||
		!Number.isFinite(caja.width) ||
		!Number.isFinite(caja.height) ||
		caja.width < 0 ||
		caja.height < 0
	) {
		throw new Error(`La ${nombre} debe tener coordenadas y dimensiones válidas.`);
	}
}

function lineasHorizontales(caja: Caja): number[] {
	return [caja.y, caja.y + caja.height / 2, caja.y + caja.height];
}

function lineasVerticales(caja: Caja): number[] {
	return [caja.x, caja.x + caja.width / 2, caja.x + caja.width];
}

function buscarMejorAjuste(
	origenes: readonly number[],
	objetivos: readonly number[],
	umbral: number
): { ajuste: number; guia: number | null } {
	let mejorDistancia = Infinity;
	let mejorAjuste = 0;
	let mejorGuia: number | null = null;

	for (const origen of origenes) {
		for (const objetivo of objetivos) {
			const diferencia = objetivo - origen;
			const distancia = Math.abs(diferencia);
			if (distancia <= umbral && distancia < mejorDistancia) {
				mejorDistancia = distancia;
				mejorAjuste = diferencia === 0 ? 0 : diferencia;
				mejorGuia = objetivo;
			}
		}
	}

	return { ajuste: mejorAjuste, guia: mejorGuia };
}

export function calcularGuias(
	caja: Caja,
	otras: readonly Caja[],
	umbral: number = 6
): ResultadoGuias {
	validarCaja(caja, 'caja');
	if (!Array.isArray(otras)) {
		throw new Error('La lista de otras cajas debe ser un arreglo.');
	}
	for (const otra of otras) {
		validarCaja(otra, 'caja de referencia');
	}
	if (!Number.isFinite(umbral) || umbral < 0) {
		throw new Error('El umbral de las guías debe ser un número no negativo.');
	}

	const objetivosX: number[] = [...REFERENCIAS_HOJA_X];
	const objetivosY: number[] = [...REFERENCIAS_HOJA_Y];
	for (const otra of otras) {
		objetivosX.push(...lineasVerticales(otra));
		objetivosY.push(...lineasHorizontales(otra));
	}

	const resultadoX = buscarMejorAjuste(lineasVerticales(caja), objetivosX, umbral);
	const resultadoY = buscarMejorAjuste(lineasHorizontales(caja), objetivosY, umbral);

	return {
		dx: resultadoX.ajuste,
		dy: resultadoY.ajuste,
		vertical: resultadoX.guia,
		horizontal: resultadoY.guia
	};
}
