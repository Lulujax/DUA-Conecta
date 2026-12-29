import { safeColor } from '$lib/sanitize';
import { FORMAS_VALIDAS } from './formas';
import { rutaTrazo } from './trazos';
import type { ElementoEditor } from './tipos';

function redondear(valor: number): number {
	const resultado = Math.round(valor * 100) / 100;
	return resultado === 0 ? 0 : resultado;
}

function puntosEstrella(ancho: number, alto: number, mitad: number): string {
	const centroX = ancho / 2;
	const centroY = alto / 2;
	const radioExtX = Math.max(0, ancho / 2 - mitad);
	const radioExtY = Math.max(0, alto / 2 - mitad);
	const radioIntX = radioExtX * 0.4;
	const radioIntY = radioExtY * 0.4;
	const vertices: string[] = [];

	for (let i = 0; i < 10; i++) {
		const angulo = -Math.PI / 2 + (i * Math.PI) / 5;
		const rx = i % 2 === 0 ? radioExtX : radioIntX;
		const ry = i % 2 === 0 ? radioExtY : radioIntY;
		const px = redondear(centroX + Math.cos(angulo) * rx);
		const py = redondear(centroY + Math.sin(angulo) * ry);
		vertices.push(`${px},${py}`);
	}

	return vertices.join(' ');
}

function rutaCorazon(ancho: number, alto: number, mitad: number): string {
	const w = Math.max(0, ancho - mitad * 2);
	const h = Math.max(0, alto - mitad * 2);
	const px = (u: number) => redondear(mitad + u * w);
	const py = (v: number) => redondear(mitad + v * h);

	return [
		`M ${px(0.5)} ${py(1)}`,
		`C ${px(0.12)} ${py(0.72)} ${px(0)} ${py(0.45)} ${px(0)} ${py(0.28)}`,
		`C ${px(0)} ${py(0.1)} ${px(0.14)} ${py(0)} ${px(0.28)} ${py(0)}`,
		`C ${px(0.39)} ${py(0)} ${px(0.47)} ${py(0.08)} ${px(0.5)} ${py(0.18)}`,
		`C ${px(0.53)} ${py(0.08)} ${px(0.61)} ${py(0)} ${px(0.72)} ${py(0)}`,
		`C ${px(0.86)} ${py(0)} ${px(1)} ${py(0.1)} ${px(1)} ${py(0.28)}`,
		`C ${px(1)} ${py(0.45)} ${px(0.88)} ${py(0.72)} ${px(0.5)} ${py(1)}`,
		'Z'
	].join(' ');
}

function rutaGlobo(ancho: number, alto: number, mitad: number): string {
	const w = Math.max(0, ancho - mitad * 2);
	const h = Math.max(0, alto - mitad * 2);
	const x0 = mitad;
	const x1 = mitad + w;
	const y0 = mitad;
	const altoCuerpo = h * 0.78;
	const yCuerpo = y0 + altoCuerpo;
	const yFin = y0 + h;
	const radio = Math.min(w, altoCuerpo) * 0.18;
	const picoIzqX = x0 + Math.max(radio, w * 0.2);
	const picoDerX = x0 + Math.min(w - radio, w * 0.38);
	const picoPuntaX = x0 + w * 0.15;

	return [
		`M ${redondear(x0 + radio)} ${redondear(y0)}`,
		`L ${redondear(x1 - radio)} ${redondear(y0)}`,
		`Q ${redondear(x1)} ${redondear(y0)} ${redondear(x1)} ${redondear(y0 + radio)}`,
		`L ${redondear(x1)} ${redondear(yCuerpo - radio)}`,
		`Q ${redondear(x1)} ${redondear(yCuerpo)} ${redondear(x1 - radio)} ${redondear(yCuerpo)}`,
		`L ${redondear(picoDerX)} ${redondear(yCuerpo)}`,
		`L ${redondear(picoPuntaX)} ${redondear(yFin)}`,
		`L ${redondear(picoIzqX)} ${redondear(yCuerpo)}`,
		`L ${redondear(x0 + radio)} ${redondear(yCuerpo)}`,
		`Q ${redondear(x0)} ${redondear(yCuerpo)} ${redondear(x0)} ${redondear(yCuerpo - radio)}`,
		`L ${redondear(x0)} ${redondear(y0 + radio)}`,
		`Q ${redondear(x0)} ${redondear(y0)} ${redondear(x0 + radio)} ${redondear(y0)}`,
		'Z'
	].join(' ');
}

export function renderizarFormaSvg(elemento: ElementoEditor): string {
	if (
		!elemento ||
		elemento.type !== 'shape' ||
		(elemento.shapeType !== undefined && !FORMAS_VALIDAS.has(elemento.shapeType))
	) {
		throw new Error('El elemento debe ser una forma válida.');
	}
	const borde = safeColor(elemento.stroke, '#000000');
	const relleno = safeColor(elemento.fill, 'transparent');
	const grosor = Math.max(1, Math.min(50, Number(elemento.strokeWidth) || 4));
	const ancho = Math.max(1, Math.min(2000, Number(elemento.width) || 100));
	const alto = Math.max(1, Math.min(2000, Number(elemento.height) || 20));
	const mitad = grosor / 2;

	if (elemento.shapeType === 'line') {
		const altoLinea = Math.max(1, grosor);
		return `<svg width="${ancho}" height="${altoLinea}" viewBox="0 0 ${ancho} ${altoLinea}" xmlns="http://www.w3.org/2000/svg"><line x1="0" y1="50%" x2="${ancho}" y2="50%" stroke="${borde}" stroke-width="${grosor}" stroke-linecap="round"/></svg>`;
	}
	if (elemento.shapeType === 'dashed') {
		const altoLinea = Math.max(1, grosor);
		const patron = `${grosor * 3} ${grosor * 2}`;
		return `<svg width="${ancho}" height="${altoLinea}" viewBox="0 0 ${ancho} ${altoLinea}" xmlns="http://www.w3.org/2000/svg"><line x1="0" y1="50%" x2="${ancho}" y2="50%" stroke="${borde}" stroke-width="${grosor}" stroke-dasharray="${patron}" stroke-linecap="round"/></svg>`;
	}
	if (elemento.shapeType === 'arrow') {
		const altoFlecha = Math.max(alto, 18);
		const centroY = altoFlecha / 2;
		return `<svg width="${ancho}" height="${altoFlecha}" viewBox="0 0 ${ancho} ${altoFlecha}" xmlns="http://www.w3.org/2000/svg"><line x1="0" y1="50%" x2="${Math.max(1, ancho - 10)}" y2="50%" stroke="${borde}" stroke-width="${grosor}" stroke-linecap="round"/><polygon points="${Math.max(1, ancho - 12)},${centroY - 5} ${ancho},${centroY} ${Math.max(1, ancho - 12)},${centroY + 5}" fill="${borde}"/></svg>`;
	}
	if (elemento.shapeType === 'circle') {
		const radio = Math.max(0, Math.min(ancho, alto) / 2 - mitad);
		return `<svg width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}" xmlns="http://www.w3.org/2000/svg"><circle cx="50%" cy="50%" r="${radio}" stroke="${borde}" stroke-width="${grosor}" fill="${relleno}" /></svg>`;
	}
	if (elemento.shapeType === 'ellipse') {
		const rx = Math.max(0, ancho / 2 - mitad);
		const ry = Math.max(0, alto / 2 - mitad);
		return `<svg width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}" xmlns="http://www.w3.org/2000/svg"><ellipse cx="50%" cy="50%" rx="${rx}" ry="${ry}" stroke="${borde}" stroke-width="${grosor}" fill="${relleno}" /></svg>`;
	}
	if (elemento.shapeType === 'triangle') {
		return `<svg width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}" xmlns="http://www.w3.org/2000/svg"><polygon points="${ancho / 2},${mitad} ${ancho - mitad},${alto - mitad} ${mitad},${alto - mitad}" stroke="${borde}" stroke-width="${grosor}" fill="${relleno}" stroke-linejoin="round"/></svg>`;
	}
	if (elemento.shapeType === 'diamond') {
		return `<svg width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}" xmlns="http://www.w3.org/2000/svg"><polygon points="${ancho / 2},${mitad} ${ancho - mitad},${alto / 2} ${ancho / 2},${alto - mitad} ${mitad},${alto / 2}" stroke="${borde}" stroke-width="${grosor}" fill="${relleno}" stroke-linejoin="round"/></svg>`;
	}
	if (elemento.shapeType === 'star') {
		const puntos = puntosEstrella(ancho, alto, mitad);
		return `<svg width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}" xmlns="http://www.w3.org/2000/svg"><polygon points="${puntos}" stroke="${borde}" stroke-width="${grosor}" fill="${relleno}" stroke-linejoin="round"/></svg>`;
	}
	if (elemento.shapeType === 'heart') {
		const ruta = rutaCorazon(ancho, alto, mitad);
		return `<svg width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}" xmlns="http://www.w3.org/2000/svg"><path d="${ruta}" stroke="${borde}" stroke-width="${grosor}" fill="${relleno}" stroke-linejoin="round"/></svg>`;
	}
	if (elemento.shapeType === 'bubble') {
		const ruta = rutaGlobo(ancho, alto, mitad);
		return `<svg width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}" xmlns="http://www.w3.org/2000/svg"><path d="${ruta}" stroke="${borde}" stroke-width="${grosor}" fill="${relleno}" stroke-linejoin="round"/></svg>`;
	}
	if (elemento.shapeType === 'rounded') {
		const rectAncho = Math.max(0, ancho - grosor);
		const rectAlto = Math.max(0, alto - grosor);
		const radio = redondear(Math.min(ancho, alto) * 0.18);
		return `<svg width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}" xmlns="http://www.w3.org/2000/svg"><rect x="${mitad}" y="${mitad}" width="${rectAncho}" height="${rectAlto}" rx="${radio}" ry="${radio}" stroke="${borde}" stroke-width="${grosor}" fill="${relleno}" /></svg>`;
	}

	const rectAncho = Math.max(0, ancho - grosor);
	const rectAlto = Math.max(0, alto - grosor);
	return `<svg width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}" xmlns="http://www.w3.org/2000/svg"><rect x="${mitad}" y="${mitad}" width="${rectAncho}" height="${rectAlto}" stroke="${borde}" stroke-width="${grosor}" fill="${relleno}" /></svg>`;
}

export function renderizarTrazoSvg(elemento: ElementoEditor): string {
	if (!elemento || elemento.type !== 'drawing') {
		throw new Error('El elemento debe ser un trazo válido.');
	}
	if (
		!Array.isArray(elemento.points) ||
		elemento.points.length < 2 ||
		elemento.points.length % 2 !== 0
	) {
		throw new Error('El trazo debe tener puntos válidos para renderizarse.');
	}
	const color = safeColor(elemento.stroke, '#000000');
	const grosor = Math.max(1, Math.min(50, Number(elemento.strokeWidth) || 4));
	const ancho = Math.max(1, Math.min(2000, Number(elemento.width) || 100));
	const alto = Math.max(1, Math.min(2000, Number(elemento.height) || 100));
	const ruta = rutaTrazo(elemento.points, ancho, alto);

	return `<svg width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}" overflow="visible" xmlns="http://www.w3.org/2000/svg"><path d="${ruta}" fill="none" stroke="${color}" stroke-width="${grosor}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
