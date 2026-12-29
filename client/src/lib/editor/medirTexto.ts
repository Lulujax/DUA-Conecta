import { sanitizeRichText } from '$lib/sanitize';
import type { ElementoEditor } from './tipos';

export interface MedidorTexto {
	medir: (elemento: ElementoEditor) => number;
	limpiar: () => void;
}

function crearCajaMedicion(): HTMLDivElement {
	const caja = document.createElement('div');
	caja.setAttribute('aria-hidden', 'true');
	caja.style.position = 'fixed';
	caja.style.left = '-99999px';
	caja.style.top = '0';
	caja.style.visibility = 'hidden';
	caja.style.pointerEvents = 'none';
	caja.style.boxSizing = 'border-box';
	caja.style.padding = '2px 4px';
	caja.style.whiteSpace = 'pre-wrap';
	caja.style.overflowWrap = 'break-word';
	caja.style.wordBreak = 'break-word';
	caja.style.minHeight = '1.2em';
	caja.style.height = 'auto';
	caja.style.margin = '0';
	document.body.appendChild(caja);
	return caja;
}

export function crearMedidorTexto(): MedidorTexto {
	if (typeof document === 'undefined' || !document.body) {
		return {
			medir: () => 0,
			limpiar: () => undefined
		};
	}

	const caja = crearCajaMedicion();

	return {
		medir(elemento: ElementoEditor): number {
			if (!elemento || typeof elemento !== 'object') {
				throw new Error('El elemento a medir es obligatorio.');
			}
			if (elemento.type !== 'text') {
				return elemento.height;
			}
			const ancho = Math.max(1, Math.round(elemento.width));
			caja.style.width = `${ancho}px`;
			caja.style.fontFamily = elemento.fontFamily || 'Arial, sans-serif';
			caja.style.fontSize = `${elemento.fontSize ?? 16}px`;
			caja.style.lineHeight = String(elemento.lineHeight ?? 1.4);
			caja.style.textAlign = elemento.textAlign || 'left';
			caja.innerHTML = sanitizeRichText(elemento.content ?? '');
			const alto = Math.ceil(caja.getBoundingClientRect().height || caja.offsetHeight);
			return Number.isFinite(alto) && alto > 0 ? alto : 0;
		},
		limpiar(): void {
			caja.remove();
		}
	};
}
