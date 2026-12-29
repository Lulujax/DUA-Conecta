export type ModoHerramienta = 'seleccionar' | 'lapiz' | 'marcador' | 'borrador';
type ModoDibujo = 'lapiz' | 'marcador';

export const COLORES_DIBUJO = [
	{ valor: '#000000', nombre: 'Negro' },
	{ valor: '#7a7a7a', nombre: 'Gris' },
	{ valor: '#d62839', nombre: 'Rojo' },
	{ valor: '#f77f00', nombre: 'Naranja' },
	{ valor: '#ffd23f', nombre: 'Amarillo' },
	{ valor: '#2a9d4b', nombre: 'Verde' },
	{ valor: '#1d70d6', nombre: 'Azul' },
	{ valor: '#8667c8', nombre: 'Morado' },
	{ valor: '#e75a9b', nombre: 'Rosado' },
	{ valor: '#8b5a2b', nombre: 'Marrón' }
] as const;

export const GROSORES: Record<ModoDibujo | 'borrador', readonly number[]> = {
	lapiz: [2, 4, 8, 14],
	marcador: [12, 20, 30, 44],
	borrador: [6, 12, 24, 40]
};

const OPACIDAD: Record<ModoDibujo, number> = { lapiz: 1, marcador: 0.4 };

class Herramienta {
	modo = $state<ModoHerramienta>('seleccionar');
	private colores = $state<Record<ModoDibujo, string>>({ lapiz: '#000000', marcador: '#ffd23f' });
	private grosores = $state({ lapiz: 4, marcador: 20, borrador: 12 });

	get estaDibujando(): boolean {
		return this.modo !== 'seleccionar';
	}

	get color(): string {
		return this.colores[this.modo === 'marcador' ? 'marcador' : 'lapiz'];
	}

	get opacidad(): number {
		return OPACIDAD[this.modo === 'marcador' ? 'marcador' : 'lapiz'];
	}

	get grosor(): number {
		return this.modo === 'seleccionar' ? this.grosores.lapiz : this.grosores[this.modo];
	}

	elegir(modo: ModoHerramienta): void {
		this.modo = modo;
	}

	elegirColor(color: string): void {
		if (!/^#[0-9a-f]{6}$/i.test(color)) {
			throw new Error('El color no es válido.');
		}
		if (this.modo === 'lapiz' || this.modo === 'marcador') {
			this.colores[this.modo] = color;
		}
	}

	elegirGrosor(grosor: number): void {
		if (!Number.isFinite(grosor) || grosor <= 0) {
			throw new Error('El grosor debe ser un número positivo.');
		}
		if (this.modo !== 'seleccionar') {
			this.grosores[this.modo] = grosor;
		}
	}
}

export const herramienta = new Herramienta();
