export interface Plantilla {
	id: number | string;
	name: string;
	description?: string | null;
	category?: string | null;
	thumbnail_url?: string | null;
}

export interface CriteriosPlantillas {
	pagina?: number;
	limite?: number;
	categoria?: string;
	busqueda?: string;
	soloFavoritas?: boolean;
}

export interface PaginaPlantillas {
	plantillas: Plantilla[];
	total: number;
}

export const TODAS_LAS_CATEGORIAS = 'Todas';
export const PLANTILLAS_POR_PAGINA = 24;

export const CATEGORIAS_PLANTILLAS = [
	TODAS_LAS_CATEGORIAS,
	'Comunicación',
	'Autonomía',
	'Conducta',
	'Atención',
	'Lectoescritura',
	'Matemáticas',
	'Motricidad fina',
	'Inglés'
] as const;

function exigirEnteroPositivo(valor: number, nombre: string): void {
	if (!Number.isInteger(valor) || valor < 1) {
		throw new Error(`El valor de ${nombre} debe ser un número entero mayor que cero.`);
	}
}

export function rutaPlantillas({
	pagina = 1,
	limite = PLANTILLAS_POR_PAGINA,
	categoria = TODAS_LAS_CATEGORIAS,
	busqueda = '',
	soloFavoritas = false
}: CriteriosPlantillas = {}): string {
	exigirEnteroPositivo(pagina, 'página');
	exigirEnteroPositivo(limite, 'límite');

	const consulta = new URLSearchParams({ pagina: String(pagina), limite: String(limite) });
	if (categoria && categoria !== TODAS_LAS_CATEGORIAS) {
		consulta.set('categoria', categoria);
	}
	if (busqueda.trim()) {
		consulta.set('busqueda', busqueda.trim());
	}
	if (soloFavoritas) {
		consulta.set('favoritas', '1');
	}
	return `/templates?${consulta}`;
}

export function leerPaginaPlantillas(respuesta: unknown): PaginaPlantillas {
	const datos = respuesta as { templates?: unknown; total?: unknown } | null;
	if (!Array.isArray(datos?.templates)) {
		throw new Error('El servidor no devolvió una lista de plantillas.');
	}
	const plantillas = datos.templates as Plantilla[];
	const total = Number.isInteger(datos.total) ? (datos.total as number) : plantillas.length;
	return { plantillas, total };
}
