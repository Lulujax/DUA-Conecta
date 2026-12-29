import { browser } from '$app/environment';
import { elegirTema, temaContrario, type Tema } from './tema';

const CLAVE_TEMA = 'theme';

class EstadoTema {
	actual = $state<Tema>('light');

	iniciar = (): void => {
		if (!browser) return;
		const prefiereOscuro = window.matchMedia('(prefers-color-scheme: dark)').matches;
		this.aplicar(elegirTema(localStorage.getItem(CLAVE_TEMA), prefiereOscuro));
	};

	alternar = (): void => {
		this.aplicar(temaContrario(this.actual));
		localStorage.setItem(CLAVE_TEMA, this.actual);
	};

	private aplicar(tema: Tema): void {
		this.actual = tema;
		document.documentElement.dataset.theme = tema;
	}
}

export const estadoTema = new EstadoTema();
