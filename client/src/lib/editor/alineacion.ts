import type { Caja } from './geometria';
import { ALTO_HOJA, ANCHO_HOJA, type ElementoEditor } from './tipos';

export type ModoAlineacion = 'izquierda' | 'centro' | 'derecha' | 'arriba' | 'medio' | 'abajo';
export type Eje = 'horizontal' | 'vertical';

interface Unidad {
	elementos: ElementoEditor[];
	caja: Caja;
}

const MODOS_VALIDOS = new Set<ModoAlineacion>([
	'izquierda',
	'centro',
	'derecha',
	'arriba',
	'medio',
	'abajo'
]);

const EJES_VALIDOS = new Set<Eje>(['horizontal', 'vertical']);

const CAJA_HOJA: Caja = { x: 0, y: 0, width: ANCHO_HOJA, height: ALTO_HOJA };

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

function cajaDeElemento(elemento: ElementoEditor): Caja {
	return {
		x: elemento.x,
		y: elemento.y,
		width: elemento.width,
		height: elemento.height
	};
}

function seCruzan(a: Caja, b: Caja): boolean {
	return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

function obtenerUnidadesMovibles(
	elementos: readonly ElementoEditor[],
	ids: readonly number[]
): Unidad[] {
	const seleccionados = new Set(ids);
	const gruposIncluidos = new Set<number>();
	const unidades: Unidad[] = [];

	for (const elemento of elementos) {
		if (!seleccionados.has(elemento.id)) {
			continue;
		}
		if (Number.isFinite(elemento.group)) {
			const grupo = elemento.group as number;
			if (gruposIncluidos.has(grupo)) {
				continue;
			}
			gruposIncluidos.add(grupo);
			const miembros = elementos.filter((actual) => actual.group === grupo && !actual.locked);
			if (miembros.length > 0) {
				unidades.push({
					elementos: miembros,
					caja: cajaEnvolvente(miembros.map(cajaDeElemento))
				});
			}
		} else if (!elemento.locked) {
			unidades.push({
				elementos: [elemento],
				caja: cajaDeElemento(elemento)
			});
		}
	}

	return unidades;
}

function aplicarDesplazamientos(
	elementos: readonly ElementoEditor[],
	desplazamientos: Map<number, { dx: number; dy: number }>
): ElementoEditor[] {
	return elementos.map((elemento) => {
		const cambio = desplazamientos.get(elemento.id);
		if (!cambio || (cambio.dx === 0 && cambio.dy === 0)) {
			return elemento;
		}
		return {
			...elemento,
			x: elemento.x + cambio.dx,
			y: elemento.y + cambio.dy
		};
	});
}

function desplazamientoAlineacion(caja: Caja, referencia: Caja, modo: ModoAlineacion): {
	dx: number;
	dy: number;
} {
	switch (modo) {
		case 'izquierda':
			return { dx: referencia.x - caja.x, dy: 0 };
		case 'centro':
			return {
				dx: referencia.x + referencia.width / 2 - (caja.x + caja.width / 2),
				dy: 0
			};
		case 'derecha':
			return { dx: referencia.x + referencia.width - (caja.x + caja.width), dy: 0 };
		case 'arriba':
			return { dx: 0, dy: referencia.y - caja.y };
		case 'medio':
			return {
				dx: 0,
				dy: referencia.y + referencia.height / 2 - (caja.y + caja.height / 2)
			};
		case 'abajo':
			return { dx: 0, dy: referencia.y + referencia.height - (caja.y + caja.height) };
	}
}

export function cajaEnvolvente(cajas: readonly Caja[]): Caja {
	if (!Array.isArray(cajas) || cajas.length === 0) {
		throw new Error('Se necesita al menos una caja para calcular la caja envolvente.');
	}
	let minX = Infinity;
	let minY = Infinity;
	let maxX = -Infinity;
	let maxY = -Infinity;

	for (const caja of cajas) {
		validarCaja(caja, 'caja');
		if (caja.x < minX) minX = caja.x;
		if (caja.y < minY) minY = caja.y;
		if (caja.x + caja.width > maxX) maxX = caja.x + caja.width;
		if (caja.y + caja.height > maxY) maxY = caja.y + caja.height;
	}

	return {
		x: minX,
		y: minY,
		width: maxX - minX,
		height: maxY - minY
	};
}

export function alinear(
	elementos: readonly ElementoEditor[],
	ids: readonly number[],
	modo: ModoAlineacion
): ElementoEditor[] {
	if (!Array.isArray(elementos)) {
		throw new Error('La lista de elementos debe ser un arreglo.');
	}
	if (!Array.isArray(ids)) {
		throw new Error('La lista de identificadores debe ser un arreglo.');
	}
	if (!MODOS_VALIDOS.has(modo)) {
		throw new Error('El modo de alineación no es válido.');
	}

	const unidades = obtenerUnidadesMovibles(elementos, ids);
	if (unidades.length === 0) {
		return [...elementos];
	}

	const referencia =
		unidades.length === 1 ? CAJA_HOJA : cajaEnvolvente(unidades.map((unidad) => unidad.caja));
	const desplazamientos = new Map<number, { dx: number; dy: number }>();

	for (const unidad of unidades) {
		const cambio = desplazamientoAlineacion(unidad.caja, referencia, modo);
		for (const elemento of unidad.elementos) {
			desplazamientos.set(elemento.id, cambio);
		}
	}

	return aplicarDesplazamientos(elementos, desplazamientos);
}

export function distribuir(
	elementos: readonly ElementoEditor[],
	ids: readonly number[],
	eje: Eje
): ElementoEditor[] {
	if (!Array.isArray(elementos)) {
		throw new Error('La lista de elementos debe ser un arreglo.');
	}
	if (!Array.isArray(ids)) {
		throw new Error('La lista de identificadores debe ser un arreglo.');
	}
	if (!EJES_VALIDOS.has(eje)) {
		throw new Error('El eje de distribución debe ser horizontal o vertical.');
	}

	const unidades = obtenerUnidadesMovibles(elementos, ids);
	if (unidades.length < 3) {
		return [...elementos];
	}

	const esHorizontal = eje === 'horizontal';
	const ordenadas = [...unidades].sort((a, b) =>
		esHorizontal ? a.caja.x - b.caja.x : a.caja.y - b.caja.y
	);

	const primera = ordenadas[0];
	const ultima = ordenadas[ordenadas.length - 1];
	const finPrimera = esHorizontal
		? primera.caja.x + primera.caja.width
		: primera.caja.y + primera.caja.height;
	const inicioUltima = esHorizontal ? ultima.caja.x : ultima.caja.y;

	let tamanoIntermedias = 0;
	for (let i = 1; i < ordenadas.length - 1; i++) {
		tamanoIntermedias += esHorizontal ? ordenadas[i].caja.width : ordenadas[i].caja.height;
	}

	const espacio = (inicioUltima - finPrimera - tamanoIntermedias) / (ordenadas.length - 1);
	const desplazamientos = new Map<number, { dx: number; dy: number }>();
	let cursor = finPrimera;

	for (let i = 1; i < ordenadas.length - 1; i++) {
		const unidad = ordenadas[i];
		const posicionDeseada = cursor + espacio;
		const dx = esHorizontal ? posicionDeseada - unidad.caja.x : 0;
		const dy = esHorizontal ? 0 : posicionDeseada - unidad.caja.y;
		for (const elemento of unidad.elementos) {
			desplazamientos.set(elemento.id, { dx, dy });
		}
		cursor = posicionDeseada + (esHorizontal ? unidad.caja.width : unidad.caja.height);
	}

	return aplicarDesplazamientos(elementos, desplazamientos);
}

export function elementosEnZona(elementos: readonly ElementoEditor[], zona: Caja): number[] {
	if (!Array.isArray(elementos)) {
		throw new Error('La lista de elementos debe ser un arreglo.');
	}
	validarCaja(zona, 'zona de selección');

	const gruposTocados = new Set<number>();
	const idsTocados = new Set<number>();

	for (const elemento of elementos) {
		if (elemento.locked) {
			continue;
		}
		if (seCruzan(cajaDeElemento(elemento), zona)) {
			idsTocados.add(elemento.id);
			if (Number.isFinite(elemento.group)) {
				gruposTocados.add(elemento.group as number);
			}
		}
	}

	const resultado: number[] = [];
	for (const elemento of elementos) {
		if (elemento.locked) {
			continue;
		}
		const enGrupoTocado =
			Number.isFinite(elemento.group) && gruposTocados.has(elemento.group as number);
		if (idsTocados.has(elemento.id) || enGrupoTocado) {
			resultado.push(elemento.id);
		}
	}

	return resultado;
}
