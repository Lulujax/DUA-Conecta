import type { Caja } from './geometria';
import { ALTO_HOJA } from './tipos';

const MARGEN_INFERIOR = 30;
const SEPARACION = 12;

function seEnciman(a: Caja, b: Caja): boolean {
	return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function buscarAlturaLibre(caja: Caja, ocupadas: readonly Caja[]): number | null {
	if (![caja.x, caja.y, caja.width, caja.height].every(Number.isFinite)) {
		throw new Error('El elemento nuevo debe tener posición y tamaño válidos.');
	}
	let altura = caja.y;
	let estorbo = ocupadas.find((otra) => seEnciman({ ...caja, y: altura }, otra));
	while (estorbo) {
		altura = estorbo.y + estorbo.height + SEPARACION;
		if (altura + caja.height > ALTO_HOJA - MARGEN_INFERIOR) {
			return null;
		}
		const candidata = { ...caja, y: altura };
		estorbo = ocupadas.find((otra) => seEnciman(candidata, otra));
	}
	return altura;
}
