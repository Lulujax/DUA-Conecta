import { generarId } from './fabrica';
import { FORMAS_VALIDAS } from './formas';
import {
	RECORTE_MINIMO,
	type Alineacion,
	type ElementoEditor,
	type Recorte,
	type TipoElemento,
	type TipoForma
} from './tipos';

const TIPOS_VALIDOS = new Set<TipoElemento>(['text', 'image', 'shape', 'drawing']);
const ALINEACIONES_VALIDAS = new Set<Alineacion>(['left', 'center', 'right', 'justify']);
const MINIMO_PUNTOS_TRAZO = 2;
const MAXIMO_PUNTOS_TRAZO = 20000;

function esObjeto(valor: unknown): valor is Record<string, unknown> {
	return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

function esNumeroFinito(valor: unknown): valor is number {
	return typeof valor === 'number' && Number.isFinite(valor);
}

const TOLERANCIA_RECORTE = 1e-9;

function esEnteroPositivo(valor: unknown): valor is number {
	return typeof valor === 'number' && Number.isInteger(valor) && valor > 0;
}

function normalizarRecorte(valor: unknown): Recorte | null {
	if (!esObjeto(valor)) {
		return null;
	}
	const { x, y, width, height } = valor;
	if (
		!esNumeroFinito(x) ||
		!esNumeroFinito(y) ||
		!esNumeroFinito(width) ||
		!esNumeroFinito(height)
	) {
		return null;
	}
	if (
		x < 0 ||
		y < 0 ||
		width < RECORTE_MINIMO ||
		height < RECORTE_MINIMO ||
		x + width > 1 + TOLERANCIA_RECORTE ||
		y + height > 1 + TOLERANCIA_RECORTE
	) {
		return null;
	}
	return { x, y, width, height };
}

function esListaPuntosValida(valor: unknown): valor is number[] {
	if (!Array.isArray(valor)) {
		return false;
	}
	if (
		valor.length < MINIMO_PUNTOS_TRAZO ||
		valor.length > MAXIMO_PUNTOS_TRAZO ||
		valor.length % 2 !== 0
	) {
		return false;
	}
	return valor.every((coordenada) => esNumeroFinito(coordenada));
}

function extraerLista(entrada: unknown): unknown[] {
	if (Array.isArray(entrada)) {
		return entrada;
	}
	if (typeof entrada === 'string') {
		try {
			const analizado: unknown = JSON.parse(entrada);
			return Array.isArray(analizado) ? analizado : [];
		} catch {
			return [];
		}
	}
	return [];
}

function asignarIdUnico(candidato: unknown, usados: Set<number>): number {
	if (esNumeroFinito(candidato) && !usados.has(candidato)) {
		usados.add(candidato);
		return candidato;
	}
	let nuevoId = generarId();
	while (usados.has(nuevoId)) {
		nuevoId = generarId();
	}
	usados.add(nuevoId);
	return nuevoId;
}

function normalizarContenidoTexto(contenidoCrudo: unknown, esNegrita: boolean): string {
	const texto = typeof contenidoCrudo === 'string' ? contenidoCrudo : '';
	if (esNegrita && texto.trim().length > 0 && !/<b\b/i.test(texto)) {
		return `<b>${texto}</b>`;
	}
	return texto;
}

function normalizarUno(
	crudo: unknown,
	capaPorDefecto: number,
	idsUsados: Set<number>
): ElementoEditor | null {
	if (!esObjeto(crudo)) {
		return null;
	}
	const tipo = crudo.type;
	if (typeof tipo !== 'string' || !TIPOS_VALIDOS.has(tipo as TipoElemento)) {
		return null;
	}
	if (
		!esNumeroFinito(crudo.x) ||
		!esNumeroFinito(crudo.y) ||
		!esNumeroFinito(crudo.width) ||
		!esNumeroFinito(crudo.height) ||
		crudo.width < 0 ||
		crudo.height < 0
	) {
		return null;
	}

	const tipoValido = tipo as TipoElemento;
	if (tipoValido === 'image') {
		if (typeof crudo.url !== 'string' || !crudo.url.trim()) {
			return null;
		}
	}
	if (tipoValido === 'shape') {
		if (typeof crudo.shapeType !== 'string' || !FORMAS_VALIDAS.has(crudo.shapeType as TipoForma)) {
			return null;
		}
	}
	if (tipoValido === 'drawing') {
		if (!esListaPuntosValida(crudo.points)) {
			return null;
		}
	}

	const elemento: ElementoEditor = {
		id: asignarIdUnico(crudo.id, idsUsados),
		type: tipoValido,
		x: crudo.x,
		y: crudo.y,
		width: crudo.width,
		height: crudo.height,
		z: esNumeroFinito(crudo.z) ? crudo.z : capaPorDefecto
	};

	if (esNumeroFinito(crudo.rotation)) elemento.rotation = crudo.rotation;
	if (esNumeroFinito(crudo.opacity)) elemento.opacity = crudo.opacity;
	if (typeof crudo.flipX === 'boolean') elemento.flipX = crudo.flipX;
	if (typeof crudo.locked === 'boolean') elemento.locked = crudo.locked;
	if (esNumeroFinito(crudo.group)) elemento.group = crudo.group;

	if (tipoValido === 'text') {
		elemento.content = normalizarContenidoTexto(crudo.content, crudo.isBold === true);
		if (esNumeroFinito(crudo.fontSize)) elemento.fontSize = crudo.fontSize;
		if (typeof crudo.fontFamily === 'string') elemento.fontFamily = crudo.fontFamily;
		if (typeof crudo.color === 'string') elemento.color = crudo.color;
		if (
			typeof crudo.textAlign === 'string' &&
			ALINEACIONES_VALIDAS.has(crudo.textAlign as Alineacion)
		) {
			elemento.textAlign = crudo.textAlign as Alineacion;
		}
		if (esNumeroFinito(crudo.lineHeight)) elemento.lineHeight = crudo.lineHeight;
	} else if (tipoValido === 'image') {
		elemento.url = crudo.url as string;
		if (esEnteroPositivo(crudo.pictogram)) {
			elemento.pictogram = crudo.pictogram;
		}
		const recorte = normalizarRecorte(crudo.crop);
		if (recorte) {
			elemento.crop = recorte;
		}
	} else if (tipoValido === 'drawing') {
		elemento.points = [...(crudo.points as number[])];
		if (typeof crudo.stroke === 'string') elemento.stroke = crudo.stroke;
		if (esNumeroFinito(crudo.strokeWidth)) elemento.strokeWidth = crudo.strokeWidth;
	} else {
		elemento.shapeType = crudo.shapeType as TipoForma;
		if (typeof crudo.stroke === 'string') elemento.stroke = crudo.stroke;
		if (typeof crudo.fill === 'string' || crudo.fill === null) elemento.fill = crudo.fill;
		if (esNumeroFinito(crudo.strokeWidth)) elemento.strokeWidth = crudo.strokeWidth;
	}

	return elemento;
}

export function normalizarElementos(entrada: unknown): ElementoEditor[] {
	const lista = extraerLista(entrada);
	const idsUsados = new Set<number>();
	const resultado: ElementoEditor[] = [];

	for (const crudo of lista) {
		const elemento = normalizarUno(crudo, resultado.length + 1, idsUsados);
		if (elemento) {
			resultado.push(elemento);
		}
	}

	return resultado;
}
