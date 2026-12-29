import { siguienteZoom } from './zoom';

class Vista {
	escalaAjustada = $state(1);
	private zoomElegido = $state<number | null>(null);

	get escala(): number {
		return this.zoomElegido ?? this.escalaAjustada;
	}

	get estaAjustada(): boolean {
		return this.zoomElegido === null;
	}

	cambiar(sentido: 'acercar' | 'alejar'): void {
		this.zoomElegido = siguienteZoom(this.escala, sentido);
	}

	ajustar(): void {
		this.zoomElegido = null;
	}
}

export const vista = new Vista();
