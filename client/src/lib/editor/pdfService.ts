import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { conHojaPreparada } from './capturaHoja';
import { registro } from './registro';
import { ALTO_HOJA, ANCHO_HOJA } from './tipos';

function esManejador(elemento: Element): boolean {
	return elemento.hasAttribute('data-manejador');
}

function capturarCanvas(hoja: HTMLElement, escala: number): Promise<HTMLCanvasElement> {
	const ancho = hoja.offsetWidth || ANCHO_HOJA;
	const alto = hoja.offsetHeight || ALTO_HOJA;
	return html2canvas(hoja, {
		scale: escala,
		useCORS: true,
		backgroundColor: '#FFFFFF',
		scrollX: 0,
		scrollY: 0,
		width: ancho,
		height: alto,
		windowWidth: ancho,
		windowHeight: alto,
		logging: false,
		ignoreElements: esManejador
	});
}

export async function downloadPdf(
	canvasContainerRef: HTMLElement,
	filename: string
): Promise<void> {
	if (!canvasContainerRef) {
		throw new Error('No se encontró el área de diseño para generar el PDF.');
	}
	if (typeof filename !== 'string' || !filename.trim()) {
		throw new Error('El nombre del archivo PDF es obligatorio.');
	}

	registro.info('pdf_inicio', { estado: 'iniciado' });
	try {
		await conHojaPreparada(canvasContainerRef, async (hoja) => {
			const canvas = await capturarCanvas(hoja, 3);
			const imgData = canvas.toDataURL('image/png');
			const pdf = new jsPDF({ orientation: 'p', unit: 'px', format: 'letter', compress: true });
			const anchoPagina = pdf.internal.pageSize.getWidth();
			const altoPagina = pdf.internal.pageSize.getHeight();
			const propiedades = pdf.getImageProperties(imgData);
			const escala = Math.min(anchoPagina / propiedades.width, altoPagina / propiedades.height);
			const anchoFinal = propiedades.width * escala;
			const altoFinal = propiedades.height * escala;
			const x = (anchoPagina - anchoFinal) / 2;
			const y = (altoPagina - altoFinal) / 2;
			pdf.addImage(imgData, 'PNG', x, y, anchoFinal, altoFinal, undefined, 'MEDIUM');
			pdf.save(filename);
		});
		registro.info('pdf_completado', { estado: 'ok' });
	} catch (error) {
		registro.error('pdf_error', { estado: 'fallido' });
		throw error;
	}
}

export async function generarVistaPrevia(contenedor: HTMLElement): Promise<string> {
	if (!contenedor) {
		throw new Error('No se encontró el área de diseño para generar la vista previa.');
	}
	return conHojaPreparada(contenedor, async (hoja) => {
		const canvas = await capturarCanvas(hoja, 0.5);
		return canvas.toDataURL('image/jpeg', 0.6);
	});
}

export const pdfService = {
	downloadPdf,
	generarVistaPrevia
};
