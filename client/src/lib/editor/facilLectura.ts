import type { Caja } from './geometria';
import { ALTO_HOJA, type ElementoEditor } from './tipos';

export interface ResultadoFacilLectura {
	elementos: ElementoEditor[];
	cambiados: number;
	porRevisar: number;
}

type ElementoConEstilo = ElementoEditor & {
	fontStyle?: string;
	isItalic?: boolean;
};

interface ResultadoEmpuje {
	exito: boolean;
	candidatos: ElementoConEstilo[];
}

const FUENTE_OBJETIVO = 'Arial';
const LETRA_DE_CUADRICULA = /courier/i;
const TAMANO_MINIMO_LETRA = 18;
const INTERLINEADO_MINIMO = 1.5;
const TAMANO_POR_DEFECTO = 16;
const SEPARACION_EMPUJE = 8;
const ANCHO_MEDIO_LETRA = 0.6;
const RELLENO_HORIZONTAL_TEXTO = 8;

function clonarElemento(elemento: ElementoEditor): ElementoConEstilo {
	const copia: ElementoConEstilo = { ...elemento };
	if (elemento.points) {
		copia.points = [...elemento.points];
	}
	return copia;
}

function textoPlano(html: string): string {
	return html
		.replace(/<[^>]+>/g, '')
		.replace(/&nbsp;/gi, ' ')
		.trim();
}

function esTextoIgnorable(elemento: ElementoEditor): boolean {
	if (elemento.type !== 'text' || elemento.locked) {
		return true;
	}
	if (LETRA_DE_CUADRICULA.test(elemento.fontFamily ?? '')) {
		return true;
	}
	const plano = textoPlano(elemento.content ?? '');
	return plano.length === 0 || /^[_\s]+$/.test(plano);
}

function quitarEtiquetasCursiva(html: string): string {
	return html.replace(/<\/?(?:i|em)(?:\s[^>]*)?>/gi, '');
}

function tamanoSinPartirPalabras(elemento: ElementoEditor, tamanoActual: number): number {
	const palabras = textoPlano((elemento.content ?? '').replace(/<[^>]+>/g, ' ')).split(/\s+/);
	const letrasDeLaMasLarga = Math.max(1, ...palabras.map((palabra) => palabra.length));
	const anchoDisponible = Math.max(1, elemento.width - RELLENO_HORIZONTAL_TEXTO);
	const tamanoQueCabe = Math.floor(anchoDisponible / (letrasDeLaMasLarga * ANCHO_MEDIO_LETRA));
	return Math.max(tamanoActual, Math.min(TAMANO_MINIMO_LETRA, tamanoQueCabe));
}

export function quedaPequeno(elemento: ElementoEditor): boolean {
	return !esTextoIgnorable(elemento) && (elemento.fontSize ?? TAMANO_POR_DEFECTO) < TAMANO_MINIMO_LETRA;
}

function estimarAltoTexto(elemento: ElementoEditor): number {
	const tamano =
		typeof elemento.fontSize === 'number' && Number.isFinite(elemento.fontSize)
			? elemento.fontSize
			: TAMANO_MINIMO_LETRA;
	const interlineado =
		typeof elemento.lineHeight === 'number' && Number.isFinite(elemento.lineHeight)
			? elemento.lineHeight
			: INTERLINEADO_MINIMO;
	const conSaltos = (elemento.content ?? '')
		.replace(/<br\s*\/?>/gi, '\n')
		.replace(/<\/(?:p|div|li)>/gi, '\n')
		.replace(/<[^>]+>/g, '')
		.replace(/&nbsp;/gi, ' ');
	const parrafos = conSaltos.split('\n');
	if (parrafos.length > 1 && parrafos[parrafos.length - 1].trim() === '') {
		parrafos.pop();
	}

	const anchoEfectivo = Math.max(elemento.width, tamano);
	const caracteresPorLinea = Math.max(1, Math.floor(anchoEfectivo / (tamano * 0.55)));
	let totalLineas = 0;

	for (const parrafo of parrafos) {
		const largo = parrafo.trim().length;
		totalLineas += Math.max(1, Math.ceil(largo / caracteresPorLinea));
	}

	return Math.ceil(Math.max(1, totalLineas) * tamano * interlineado);
}

function medirAltoTexto(
	elemento: ElementoEditor,
	medirAlto?: (elemento: ElementoEditor) => number
): number {
	if (medirAlto) {
		const medido = medirAlto(elemento);
		if (Number.isFinite(medido) && medido > 0) {
			return medido;
		}
	}
	return estimarAltoTexto(elemento);
}

function aplicarEstiloTexto(
	elemento: ElementoConEstilo,
	medirAlto?: (elemento: ElementoEditor) => number
): { elemento: ElementoConEstilo; cambiado: boolean } {
	if (esTextoIgnorable(elemento)) {
		return { elemento, cambiado: false };
	}

	const copia = clonarElemento(elemento);
	let cambiado = false;

	if (copia.fontFamily !== FUENTE_OBJETIVO) {
		copia.fontFamily = FUENTE_OBJETIVO;
		cambiado = true;
	}

	const tamanoActual =
		typeof copia.fontSize === 'number' && Number.isFinite(copia.fontSize)
			? copia.fontSize
			: TAMANO_POR_DEFECTO;
	const tamanoNuevo = tamanoSinPartirPalabras(copia, tamanoActual);
	if (copia.fontSize === undefined || tamanoNuevo !== tamanoActual) {
		copia.fontSize = tamanoNuevo;
		cambiado = true;
	}

	const interlineadoActual =
		typeof copia.lineHeight === 'number' && Number.isFinite(copia.lineHeight)
			? copia.lineHeight
			: 0;
	if (copia.lineHeight === undefined || interlineadoActual < INTERLINEADO_MINIMO) {
		copia.lineHeight = INTERLINEADO_MINIMO;
		cambiado = true;
	}

	if (copia.textAlign === 'justify') {
		copia.textAlign = 'left';
		cambiado = true;
	}

	if (
		typeof copia.fontStyle === 'string' &&
		/^(?:italic|oblique)$/i.test(copia.fontStyle.trim())
	) {
		delete copia.fontStyle;
		cambiado = true;
	}

	if (copia.isItalic === true) {
		delete copia.isItalic;
		cambiado = true;
	}

	const contenidoOriginal = copia.content ?? '';
	const contenidoLimpio = quitarEtiquetasCursiva(contenidoOriginal);
	if (contenidoLimpio !== contenidoOriginal) {
		copia.content = contenidoLimpio;
		cambiado = true;
	}

	if (!cambiado) {
		return { elemento, cambiado: false };
	}

	const altoNuevo = medirAltoTexto(copia, medirAlto);
	copia.height = Math.max(copia.height, altoNuevo);
	return { elemento: copia, cambiado: true };
}

function claveUnidad(elemento: ElementoEditor): string {
	return typeof elemento.group === 'number' && Number.isFinite(elemento.group)
		? `g:${elemento.group}`
		: `e:${elemento.id}`;
}

function seEnciman(a: Caja, b: Caja): boolean {
	return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

function contieneCaja(exterior: Caja, interior: Caja): boolean {
	return (
		exterior.x <= interior.x &&
		exterior.x + exterior.width >= interior.x + interior.width &&
		exterior.y <= interior.y &&
		exterior.y + exterior.height >= interior.y + interior.height
	);
}

function agruparPorUnidad(
	elementos: readonly ElementoConEstilo[]
): { miembros: Map<string, ElementoConEstilo[]>; bloqueadas: Set<string> } {
	const miembros = new Map<string, ElementoConEstilo[]>();
	const bloqueadas = new Set<string>();

	for (const elemento of elementos) {
		const clave = claveUnidad(elemento);
		const lista = miembros.get(clave);
		if (lista) {
			lista.push(elemento);
		} else {
			miembros.set(clave, [elemento]);
		}
		if (elemento.locked) {
			bloqueadas.add(clave);
		}
	}

	return { miembros, bloqueadas };
}

function intentarEmpujarConSeparacion(
	actuales: readonly ElementoConEstilo[],
	idTexto: number,
	separacion: number
): ResultadoEmpuje {
	const candidatos = actuales.map(clonarElemento);
	const texto = candidatos.find((el) => el.id === idTexto);
	if (!texto) {
		return { exito: true, candidatos };
	}

	const { miembros, bloqueadas } = agruparPorUnidad(candidatos);
	const cola: Array<{ elemento: ElementoConEstilo; yReferencia: number }> = [
		{ elemento: texto, yReferencia: texto.y }
	];
	const limitePasos = candidatos.length * candidatos.length + 10;
	let pasos = 0;

	while (cola.length > 0) {
		pasos++;
		if (pasos > limitePasos) {
			return { exito: false, candidatos: [] };
		}
		const actual = cola.shift()!;
		const unidadActual = claveUnidad(actual.elemento);

		for (const [unidadDestino, listaDestino] of miembros) {
			if (unidadDestino === unidadActual) {
				continue;
			}

			let dyNecesario = 0;
			for (const miembro of listaDestino) {
				if (miembro.y > actual.yReferencia && seEnciman(actual.elemento, miembro)) {
					const necesario = actual.elemento.y + actual.elemento.height + separacion - miembro.y;
					if (necesario > dyNecesario) {
						dyNecesario = necesario;
					}
				}
			}

			if (dyNecesario <= 0) {
				continue;
			}
			if (bloqueadas.has(unidadDestino)) {
				return { exito: false, candidatos: [] };
			}

			for (const miembro of listaDestino) {
				const yAnterior = miembro.y;
				miembro.y += dyNecesario;
				if (miembro.y + miembro.height > ALTO_HOJA) {
					return { exito: false, candidatos: [] };
				}
				cola.push({ elemento: miembro, yReferencia: yAnterior });
			}
		}
	}

	return { exito: true, candidatos };
}

function intentarEmpujarDebajo(
	actuales: readonly ElementoConEstilo[],
	idTexto: number
): ResultadoEmpuje {
	const conMargen = intentarEmpujarConSeparacion(actuales, idTexto, SEPARACION_EMPUJE);
	if (conMargen.exito) {
		return conMargen;
	}
	return intentarEmpujarConSeparacion(actuales, idTexto, 0);
}

function desbordaContenedorOriginal(
	textoActual: ElementoConEstilo,
	actuales: readonly ElementoConEstilo[],
	originales: ReadonlyMap<number, ElementoEditor>
): boolean {
	const textoOriginal = originales.get(textoActual.id);
	if (!textoOriginal) {
		return false;
	}
	for (const otro of actuales) {
		if (otro.id === textoActual.id || otro.type !== 'shape') {
			continue;
		}
		const otroOriginal = originales.get(otro.id);
		if (otroOriginal && contieneCaja(otroOriginal, textoOriginal)) {
			if (textoActual.y + textoActual.height > otro.y + otro.height) {
				return true;
			}
		}
	}
	return false;
}

function encimaHermanoDeGrupo(
	textoActual: ElementoConEstilo,
	actuales: readonly ElementoConEstilo[],
	originales: ReadonlyMap<number, ElementoEditor>
): boolean {
	if (typeof textoActual.group !== 'number' || !Number.isFinite(textoActual.group)) {
		return false;
	}
	const textoOriginal = originales.get(textoActual.id);
	if (!textoOriginal) {
		return false;
	}
	for (const otro of actuales) {
		if (otro.id === textoActual.id || otro.group !== textoActual.group) {
			continue;
		}
		const otroOriginal = originales.get(otro.id);
		if (!otroOriginal || seEnciman(textoOriginal, otroOriginal)) {
			continue;
		}
		if (seEnciman(textoActual, otro)) {
			return true;
		}
	}
	return false;
}

export function aplicarFacilLectura(
	elementos: readonly ElementoEditor[],
	medirAlto?: (elemento: ElementoEditor) => number
): ResultadoFacilLectura {
	if (!Array.isArray(elementos)) {
		throw new Error('La lista de elementos debe ser un arreglo.');
	}
	if (medirAlto !== undefined && typeof medirAlto !== 'function') {
		throw new Error('La función para medir el alto debe ser una función válida.');
	}

	const originales = new Map<number, ElementoEditor>();
	const idsCambiados: number[] = [];
	let actuales: ElementoConEstilo[] = [];

	for (const elemento of elementos) {
		originales.set(elemento.id, elemento);
		const clon = clonarElemento(elemento);
		const resultado = aplicarEstiloTexto(clon, medirAlto);
		actuales.push(resultado.elemento);
		if (resultado.cambiado) {
			idsCambiados.push(elemento.id);
		}
	}

	if (idsCambiados.length === 0) {
		return {
			elementos: actuales,
			cambiados: 0,
			porRevisar: actuales.filter(quedaPequeno).length
		};
	}

	const ordenados = [...idsCambiados].sort((idA, idB) => {
		const a = originales.get(idA);
		const b = originales.get(idB);
		return (a?.y ?? 0) - (b?.y ?? 0);
	});

	const conCambios = new Set(idsCambiados);
	let porRevisar = actuales.filter((el) => !conCambios.has(el.id) && quedaPequeno(el)).length;

	for (const idTexto of ordenados) {
		const texto = actuales.find((el) => el.id === idTexto);
		if (!texto) {
			continue;
		}

		let revisar = quedaPequeno(texto);
		if (texto.y + texto.height > ALTO_HOJA) {
			revisar = true;
		}
		if (desbordaContenedorOriginal(texto, actuales, originales)) {
			revisar = true;
		}

		const empuje = intentarEmpujarDebajo(actuales, idTexto);
		if (empuje.exito) {
			actuales = empuje.candidatos;
		} else {
			revisar = true;
		}

		const textoFinal = actuales.find((el) => el.id === idTexto);
		if (textoFinal && encimaHermanoDeGrupo(textoFinal, actuales, originales)) {
			revisar = true;
		}

		if (revisar) {
			porRevisar++;
		}
	}

	return {
		elementos: actuales,
		cambiados: idsCambiados.length,
		porRevisar
	};
}
