import { generarId } from './fabrica';
import type { Punto } from './geometria';
import { TAMANO_MINIMO, type ElementoEditor } from './tipos';

const DISTANCIA_MINIMA_PUNTOS = 2;

export interface OpcionesTrazo {
	color: string;
	grosor: number;
	opacidad: number;
	z: number;
}

function redondearDecimales(valor: number, factor: number): number {
	const resultado = Math.round(valor * factor) / factor;
	return resultado === 0 ? 0 : resultado;
}

function formatearCoordenada(valor: number): string {
	return String(redondearDecimales(valor, 100));
}

function validarPunto(punto: Punto, mensaje: string): void {
	if (!punto || !Number.isFinite(punto.x) || !Number.isFinite(punto.y)) {
		throw new Error(mensaje);
	}
}

function distanciaPuntoSegmento(punto: Punto, inicio: Punto, fin: Punto): number {
	const dx = fin.x - inicio.x;
	const dy = fin.y - inicio.y;
	const largoCuadrado = dx * dx + dy * dy;
	if (largoCuadrado === 0) {
		return Math.hypot(punto.x - inicio.x, punto.y - inicio.y);
	}
	const proporcion = Math.max(
		0,
		Math.min(1, ((punto.x - inicio.x) * dx + (punto.y - inicio.y) * dy) / largoCuadrado)
	);
	const proyX = inicio.x + proporcion * dx;
	const proyY = inicio.y + proporcion * dy;
	return Math.hypot(punto.x - proyX, punto.y - proyY);
}

function espaciarPuntos(puntos: readonly Punto[], distanciaMinima: number): Punto[] {
	const resultado: Punto[] = [puntos[0]];
	for (const punto of puntos.slice(1, -1)) {
		const anterior = resultado[resultado.length - 1];
		if (Math.hypot(punto.x - anterior.x, punto.y - anterior.y) >= distanciaMinima) {
			resultado.push(punto);
		}
	}
	const ultimo = puntos[puntos.length - 1];
	const anterior = resultado[resultado.length - 1];
	if (ultimo.x !== anterior.x || ultimo.y !== anterior.y) {
		resultado.push(ultimo);
	}
	return resultado;
}

function transformarPuntoALocal(elemento: ElementoEditor, punto: Punto): Punto {
	const centroX = elemento.x + elemento.width / 2;
	const centroY = elemento.y + elemento.height / 2;
	const dx = punto.x - centroX;
	const dy = punto.y - centroY;
	const rotacion = Number.isFinite(elemento.rotation) ? (elemento.rotation as number) : 0;
	const radianes = (rotacion * Math.PI) / 180;
	const coseno = Math.cos(radianes);
	const seno = Math.sin(radianes);
	const rotadoX = dx * coseno + dy * seno;
	const rotadoY = -dx * seno + dy * coseno;
	const localX = elemento.flipX ? -rotadoX : rotadoX;
	return {
		x: localX + elemento.width / 2,
		y: rotadoY + elemento.height / 2
	};
}

export function crearTrazo(puntos: readonly Punto[], opciones: OpcionesTrazo): ElementoEditor {
	if (!Array.isArray(puntos) || puntos.length === 0) {
		throw new Error('El trazo debe tener al menos un punto.');
	}
	for (const punto of puntos) {
		validarPunto(punto, 'Todos los puntos del trazo deben tener coordenadas numéricas finitas.');
	}
	if (!opciones || typeof opciones !== 'object') {
		throw new Error('Las opciones del trazo son obligatorias.');
	}
	if (typeof opciones.color !== 'string' || !opciones.color.trim()) {
		throw new Error('El color del trazo es obligatorio.');
	}
	if (!Number.isFinite(opciones.grosor) || opciones.grosor <= 0) {
		throw new Error('El grosor del trazo debe ser un número positivo.');
	}
	if (!Number.isFinite(opciones.opacidad) || opciones.opacidad < 0 || opciones.opacidad > 1) {
		throw new Error('La opacidad del trazo debe estar entre 0 y 1.');
	}
	if (!Number.isFinite(opciones.z)) {
		throw new Error('La capa del trazo debe ser un número finito.');
	}

	const simplificados = espaciarPuntos(puntos, DISTANCIA_MINIMA_PUNTOS);

	let minX = Infinity;
	let maxX = -Infinity;
	let minY = Infinity;
	let maxY = -Infinity;
	for (const punto of simplificados) {
		if (punto.x < minX) minX = punto.x;
		if (punto.x > maxX) maxX = punto.x;
		if (punto.y < minY) minY = punto.y;
		if (punto.y > maxY) maxY = punto.y;
	}

	const ancho = Math.max(TAMANO_MINIMO, maxX - minX + opciones.grosor);
	const alto = Math.max(TAMANO_MINIMO, maxY - minY + opciones.grosor);
	const x = (minX + maxX) / 2 - ancho / 2;
	const y = (minY + maxY) / 2 - alto / 2;

	const puntosRelativos: number[] = [];
	for (const punto of simplificados) {
		puntosRelativos.push(redondearDecimales((punto.x - x) / ancho, 10000));
		puntosRelativos.push(redondearDecimales((punto.y - y) / alto, 10000));
	}

	return {
		id: generarId(),
		type: 'drawing',
		x,
		y,
		width: ancho,
		height: alto,
		z: opciones.z,
		rotation: 0,
		stroke: opciones.color,
		strokeWidth: opciones.grosor,
		opacity: opciones.opacidad,
		flipX: false,
		points: puntosRelativos
	};
}

export function rutaTrazo(puntos: readonly number[], ancho: number, alto: number): string {
	if (!Array.isArray(puntos) || puntos.length < 2 || puntos.length % 2 !== 0) {
		throw new Error('Los puntos del trazo deben ser un arreglo par con al menos un punto.');
	}
	if (!Number.isFinite(ancho) || ancho <= 0 || !Number.isFinite(alto) || alto <= 0) {
		throw new Error('El ancho y el alto del trazo deben ser números positivos.');
	}
	for (const coordenada of puntos) {
		if (typeof coordenada !== 'number' || !Number.isFinite(coordenada)) {
			throw new Error('Todas las coordenadas del trazo deben ser números finitos.');
		}
	}

	const cantidad = puntos.length / 2;
	const x0 = puntos[0] * ancho;
	const y0 = puntos[1] * alto;

	if (cantidad === 1) {
		return `M ${formatearCoordenada(x0)} ${formatearCoordenada(y0)} l 0.01 0`;
	}

	if (cantidad === 2) {
		const x1 = puntos[2] * ancho;
		const y1 = puntos[3] * alto;
		return `M ${formatearCoordenada(x0)} ${formatearCoordenada(y0)} L ${formatearCoordenada(x1)} ${formatearCoordenada(y1)}`;
	}

	const partes: string[] = [`M ${formatearCoordenada(x0)} ${formatearCoordenada(y0)}`];
	for (let i = 1; i < cantidad - 1; i++) {
		const xi = puntos[i * 2] * ancho;
		const yi = puntos[i * 2 + 1] * alto;
		const siguienteX = puntos[(i + 1) * 2] * ancho;
		const siguienteY = puntos[(i + 1) * 2 + 1] * alto;
		const medioX = (xi + siguienteX) / 2;
		const medioY = (yi + siguienteY) / 2;
		partes.push(
			`Q ${formatearCoordenada(xi)} ${formatearCoordenada(yi)} ${formatearCoordenada(medioX)} ${formatearCoordenada(medioY)}`
		);
	}
	const ultimoX = puntos[(cantidad - 1) * 2] * ancho;
	const ultimoY = puntos[(cantidad - 1) * 2 + 1] * alto;
	partes.push(`L ${formatearCoordenada(ultimoX)} ${formatearCoordenada(ultimoY)}`);
	return partes.join(' ');
}

export function tocaTrazo(elemento: ElementoEditor, punto: Punto, radio: number): boolean {
	validarPunto(punto, 'El punto de prueba debe tener coordenadas numéricas finitas.');
	if (!Number.isFinite(radio) || radio < 0) {
		throw new Error('El radio de búsqueda debe ser un número no negativo.');
	}
	if (!elemento || elemento.type !== 'drawing') {
		return false;
	}
	if (
		!Array.isArray(elemento.points) ||
		elemento.points.length < 2 ||
		elemento.points.length % 2 !== 0
	) {
		return false;
	}
	if (
		!Number.isFinite(elemento.x) ||
		!Number.isFinite(elemento.y) ||
		!Number.isFinite(elemento.width) ||
		!Number.isFinite(elemento.height)
	) {
		return false;
	}

	const grosor =
		Number.isFinite(elemento.strokeWidth) && (elemento.strokeWidth as number) > 0
			? (elemento.strokeWidth as number)
			: 0;
	const umbral = radio + grosor / 2;
	const local = transformarPuntoALocal(elemento, punto);
	const cantidad = elemento.points.length / 2;

	const puntosLocales: Punto[] = [];
	for (let i = 0; i < cantidad; i++) {
		const rx = elemento.points[i * 2];
		const ry = elemento.points[i * 2 + 1];
		if (!Number.isFinite(rx) || !Number.isFinite(ry)) {
			return false;
		}
		puntosLocales.push({
			x: rx * elemento.width,
			y: ry * elemento.height
		});
	}

	if (puntosLocales.length === 1) {
		return Math.hypot(local.x - puntosLocales[0].x, local.y - puntosLocales[0].y) <= umbral;
	}

	for (let i = 0; i < puntosLocales.length - 1; i++) {
		if (distanciaPuntoSegmento(local, puntosLocales[i], puntosLocales[i + 1]) <= umbral) {
			return true;
		}
	}

	return false;
}
