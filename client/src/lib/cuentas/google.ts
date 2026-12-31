import { registro } from '$lib/editor/registro';

const URL_GOOGLE = 'https://accounts.google.com/gsi/client';

export interface OpcionesBotonGoogle {
	theme: 'outline' | 'filled_black';
	size: 'large';
	text: 'continue_with';
	locale: string;
	width: number;
}

export interface ApiIdentidadGoogle {
	initialize(opciones: {
		client_id: string;
		callback: (respuesta: { credential?: string }) => void;
	}): void;
	renderButton(contenedor: HTMLElement, opciones: OpcionesBotonGoogle): void;
}

type VentanaConGoogle = Window & { google?: { accounts?: { id?: ApiIdentidadGoogle } } };

export function anchoBotonGoogle(anchoDisponible: number): number {
	if (!Number.isFinite(anchoDisponible) || anchoDisponible <= 0) {
		return 300;
	}
	return Math.round(Math.min(400, Math.max(200, anchoDisponible)));
}

let carga: Promise<ApiIdentidadGoogle> | null = null;

export function cargarGoogle(): Promise<ApiIdentidadGoogle> {
	carga ??= new Promise<ApiIdentidadGoogle>((resolver, rechazar) => {
		const fallar = () => {
			carga = null;
			registro.aviso('google_carga_error', { estado: 'fallido' });
			rechazar(new Error('No se pudo cargar Google.'));
		};
		const disponible = () => (window as VentanaConGoogle).google?.accounts?.id;

		const yaCargada = disponible();
		if (yaCargada) {
			resolver(yaCargada);
			return;
		}

		const guion = document.createElement('script');
		guion.src = URL_GOOGLE;
		guion.async = true;
		guion.onload = () => {
			const api = disponible();
			if (api) {
				resolver(api);
				return;
			}
			fallar();
		};
		guion.onerror = () => {
			guion.remove();
			fallar();
		};
		document.head.appendChild(guion);
	});
	return carga;
}
