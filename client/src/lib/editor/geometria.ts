import { TAMANO_MINIMO, type ElementoEditor, type Esquina } from './tipos';

export interface Caja {
	x: number;
	y: number;
	width: number;
	height: number;
}

export interface Punto {
	x: number;
	y: number;
}

const ESQUINAS_VALIDAS = new Set<Esquina>(['tl', 'tr', 'bl', 'br', 't', 'r', 'b', 'l']);

function esLadoHorizontal(esquina: Esquina): boolean {
	return esquina === 'l' || esquina === 'r';
}

function esLadoVertical(esquina: Esquina): boolean {
	return esquina === 't' || esquina === 'b';
}

function validarPunto(punto: Punto, nombre: string): void {
	if (!punto || !Number.isFinite(punto.x) || !Number.isFinite(punto.y)) {
		throw new Error(`El ${nombre} debe tener coordenadas numéricas válidas.`);
	}
}

function posicionarDesdeEsquinaOpuesta(
	elemento: ElementoEditor,
	esquina: Esquina,
	ancho: number,
	alto: number
): Caja {
	const derecha = elemento.x + elemento.width;
	const abajo = elemento.y + elemento.height;
	const x =
		esquina === 'tl' || esquina === 'bl' || esquina === 'l' ? derecha - ancho : elemento.x;
	const y =
		esquina === 'tl' || esquina === 'tr' || esquina === 't' ? abajo - alto : elemento.y;
	return { x, y, width: ancho, height: alto };
}

function ajustarAngulo(anguloGrados: number): number {
	const normalizado = ((anguloGrados % 360) + 360) % 360;
	const multiploMasCercano = Math.round(normalizado / 45) * 45;
	const distancia = Math.abs(normalizado - multiploMasCercano);
	if (distancia < 5) {
		return multiploMasCercano % 360;
	}
	return Math.round(normalizado) % 360;
}

function calcularDimensionesCrudas(
	elemento: ElementoEditor,
	esquina: Esquina,
	dx: number,
	dy: number
): { anchoCrudo: number; altoCrudo: number } {
	const anchoCrudo = esLadoVertical(esquina)
		? elemento.width
		: esquina === 'bl' || esquina === 'tl' || esquina === 'l'
			? elemento.width - dx
			: elemento.width + dx;
	const altoCrudo = esLadoHorizontal(esquina)
		? elemento.height
		: esquina === 'tr' || esquina === 'tl' || esquina === 't'
			? elemento.height - dy
			: elemento.height + dy;
	return { anchoCrudo, altoCrudo };
}

export function moverVarios(
	elementos: readonly ElementoEditor[],
	ids: readonly number[],
	dx: number,
	dy: number
): ElementoEditor[] {
	if (!Array.isArray(elementos)) {
		throw new Error('La lista de elementos debe ser un arreglo.');
	}
	if (!Array.isArray(ids)) {
		throw new Error('La lista de identificadores debe ser un arreglo.');
	}
	if (!Number.isFinite(dx) || !Number.isFinite(dy)) {
		throw new Error('El desplazamiento debe contener números finitos.');
	}
	const conjunto = new Set(ids);
	return elementos.map((elemento) =>
		conjunto.has(elemento.id)
			? { ...elemento, x: elemento.x + dx, y: elemento.y + dy }
			: elemento
	);
}

export function redimensionar(
	elemento: ElementoEditor,
	esquina: Esquina,
	dx: number,
	dy: number,
	minimo: number = TAMANO_MINIMO
): Caja {
	if (
		!elemento ||
		!Number.isFinite(elemento.x) ||
		!Number.isFinite(elemento.y) ||
		!Number.isFinite(elemento.width) ||
		!Number.isFinite(elemento.height) ||
		elemento.width < 0 ||
		elemento.height < 0
	) {
		throw new Error('El elemento a redimensionar no tiene dimensiones válidas.');
	}
	if (!ESQUINAS_VALIDAS.has(esquina)) {
		throw new Error('La esquina de redimensionado no es válida.');
	}
	if (!Number.isFinite(dx) || !Number.isFinite(dy)) {
		throw new Error('El cambio de tamaño debe contener números finitos.');
	}
	if (!Number.isFinite(minimo) || minimo <= 0) {
		throw new Error('El tamaño mínimo debe ser un número positivo.');
	}

	const { anchoCrudo, altoCrudo } = calcularDimensionesCrudas(elemento, esquina, dx, dy);

	if (elemento.type === 'shape' && elemento.shapeType === 'circle') {
		let ladoBase: number;
		if (esLadoHorizontal(esquina)) {
			ladoBase = anchoCrudo;
		} else if (esLadoVertical(esquina)) {
			ladoBase = altoCrudo;
		} else {
			const cambioAncho = Math.abs(anchoCrudo - elemento.width);
			const cambioAlto = Math.abs(altoCrudo - elemento.height);
			ladoBase = cambioAncho >= cambioAlto ? anchoCrudo : altoCrudo;
		}
		const lado = Math.max(minimo, ladoBase);
		return posicionarDesdeEsquinaOpuesta(elemento, esquina, lado, lado);
	}

	if (elemento.type === 'image' && elemento.width > 0 && elemento.height > 0) {
		const escalaX = anchoCrudo / elemento.width;
		const escalaY = altoCrudo / elemento.height;
		let escalaElegida: number;
		if (esLadoHorizontal(esquina)) {
			escalaElegida = escalaX;
		} else if (esLadoVertical(esquina)) {
			escalaElegida = escalaY;
		} else {
			escalaElegida = Math.abs(escalaX - 1) >= Math.abs(escalaY - 1) ? escalaX : escalaY;
		}
		const escalaMinima = Math.max(minimo / elemento.width, minimo / elemento.height);
		const escalaFinal = Math.max(escalaMinima, escalaElegida);
		return posicionarDesdeEsquinaOpuesta(
			elemento,
			esquina,
			elemento.width * escalaFinal,
			elemento.height * escalaFinal
		);
	}

	const nuevoAncho = esLadoVertical(esquina) ? elemento.width : Math.max(minimo, anchoCrudo);
	const nuevoAlto = esLadoHorizontal(esquina) ? elemento.height : Math.max(minimo, altoCrudo);
	return posicionarDesdeEsquinaOpuesta(elemento, esquina, nuevoAncho, nuevoAlto);
}

export function calcularRotacion(
	centro: Punto,
	inicio: Punto,
	actual: Punto,
	rotacionInicial: number = 0
): number {
	validarPunto(centro, 'centro');
	validarPunto(inicio, 'punto inicial');
	validarPunto(actual, 'punto actual');
	if (!Number.isFinite(rotacionInicial)) {
		throw new Error('La rotación inicial debe ser un número finito.');
	}
	const anguloInicio = (Math.atan2(inicio.y - centro.y, inicio.x - centro.x) * 180) / Math.PI;
	const anguloActual = (Math.atan2(actual.y - centro.y, actual.x - centro.x) * 180) / Math.PI;
	return ajustarAngulo(rotacionInicial + (anguloActual - anguloInicio));
}
