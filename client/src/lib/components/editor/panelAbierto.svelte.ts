export type NombrePanel = 'texto' | 'imagenes' | 'formas' | 'bloques' | 'dibujar' | 'capas';

const CONSULTA_TELEFONO = '(max-width: 900px)';

class PanelAbierto {
	actual = $state<NombrePanel | null>(null);

	iniciar(): void {
		this.actual = this.esTelefono() ? null : 'texto';
	}

	alternar(nombre: NombrePanel): void {
		this.actual = this.actual === nombre ? null : nombre;
	}

	cerrarEnTelefono(): void {
		if (this.esTelefono()) this.actual = null;
	}

	private esTelefono(): boolean {
		return window.matchMedia(CONSULTA_TELEFONO).matches;
	}
}

export const panelAbierto = new PanelAbierto();
