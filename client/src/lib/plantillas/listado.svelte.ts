import { registro } from '$lib/editor/registro';
import {
	leerPaginaPlantillas,
	rutaPlantillas,
	type CriteriosPlantillas,
	type PaginaPlantillas,
	type Plantilla
} from './catalogo';

const MENSAJE_FALLO = 'No se pudieron cargar las plantillas. Revisa tu conexión.';

type Pedir = (ruta: string) => Promise<{ error?: string } & Record<string, unknown>>;
type Filtros = Pick<CriteriosPlantillas, 'categoria' | 'busqueda' | 'soloFavoritas'>;
type Resultado = { pagina: PaginaPlantillas } | { error: string };

export function crearListadoPlantillas(pedir: Pedir) {
	if (typeof pedir !== 'function') {
		throw new Error('El listado necesita una función para pedir plantillas.');
	}

	let plantillas = $state<Plantilla[]>([]);
	let total = $state(0);
	let cargando = $state(true);
	let ampliando = $state(false);
	let error = $state('');
	let errorAlAmpliar = $state('');
	let filtros: Filtros = {};
	let paginaActual = 0;
	let turno = 0;

	async function traer(pagina: number): Promise<Resultado> {
		try {
			const respuesta = await pedir(rutaPlantillas({ ...filtros, pagina }));
			if (respuesta.error) {
				registro.aviso('plantillas_rechazadas', { pagina });
				return { error: respuesta.error };
			}
			return { pagina: leerPaginaPlantillas(respuesta) };
		} catch (causa) {
			registro.error('plantillas_fallo', {
				pagina,
				tipo: causa instanceof Error ? causa.name : 'desconocido'
			});
			return { error: MENSAJE_FALLO };
		}
	}

	async function buscar(nuevos: Filtros = {}): Promise<void> {
		const miTurno = ++turno;
		filtros = { ...nuevos };
		cargando = true;
		ampliando = false;
		error = '';
		errorAlAmpliar = '';

		const resultado = await traer(1);
		if (miTurno !== turno) return;

		cargando = false;
		if ('error' in resultado) {
			error = resultado.error;
			return;
		}
		plantillas = resultado.pagina.plantillas;
		total = resultado.pagina.total;
		paginaActual = 1;
	}

	async function ampliar(): Promise<void> {
		if (cargando || ampliando || plantillas.length >= total) return;
		const miTurno = turno;
		ampliando = true;
		errorAlAmpliar = '';

		const resultado = await traer(paginaActual + 1);
		if (miTurno !== turno) return;

		ampliando = false;
		if ('error' in resultado) {
			errorAlAmpliar = resultado.error;
			return;
		}
		const conocidas = new Set(plantillas.map(({ id }) => id));
		const nuevas = resultado.pagina.plantillas.filter(({ id }) => !conocidas.has(id));
		plantillas = [...plantillas, ...nuevas];
		total = nuevas.length > 0 ? resultado.pagina.total : plantillas.length;
		paginaActual += 1;
	}

	function quitar(id: number | string): () => void {
		const indice = plantillas.findIndex((item) => String(item.id) === String(id));
		if (indice === -1) {
			return () => undefined;
		}
		const eliminada = plantillas[indice];
		const turnoOriginal = turno;
		plantillas = plantillas.filter((item) => String(item.id) !== String(id));
		total = Math.max(0, total - 1);

		return () => {
			if (turno !== turnoOriginal) return;
			if (plantillas.some((item) => String(item.id) === String(eliminada.id))) return;
			const copia = [...plantillas];
			const posicion = Math.min(indice, copia.length);
			copia.splice(posicion, 0, eliminada);
			plantillas = copia;
			total += 1;
		};
	}

	return {
		get plantillas() {
			return plantillas;
		},
		get total() {
			return total;
		},
		get cargando() {
			return cargando;
		},
		get ampliando() {
			return ampliando;
		},
		get error() {
			return error;
		},
		get errorAlAmpliar() {
			return errorAlAmpliar;
		},
		get hayMas() {
			return plantillas.length < total;
		},
		buscar,
		ampliar,
		quitar
	};
}
