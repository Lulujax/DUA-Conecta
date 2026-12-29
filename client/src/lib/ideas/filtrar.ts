import type { CriteriosFiltro, FiltroArea, FiltroCiclo, Idea } from './tipos';

const CICLOS_VALIDOS: ReadonlySet<string> = new Set(['todos', 'primero', 'segundo', 'tercero']);
const AREAS_VALIDAS: ReadonlySet<string> = new Set([
	'todos',
	'lectoescritura',
	'matematica',
	'socioemocional',
	'sensorial'
]);

function normalizarTexto(texto: string): string {
	if (typeof texto !== 'string') {
		throw new Error('El texto a normalizar debe ser una cadena de caracteres.');
	}
	return texto
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase();
}

function validarPrecondiciones(ideas: readonly Idea[], criterios: CriteriosFiltro): void {
	if (!Array.isArray(ideas)) {
		throw new Error('La lista de ideas debe ser un arreglo válido.');
	}
	if (criterios === null || typeof criterios !== 'object' || Array.isArray(criterios)) {
		throw new Error('Los criterios de filtrado deben ser un objeto válido.');
	}
	if (criterios.ciclo !== undefined && !CICLOS_VALIDOS.has(criterios.ciclo)) {
		throw new Error('El ciclo indicado no es válido.');
	}
	if (criterios.area !== undefined && !AREAS_VALIDAS.has(criterios.area)) {
		throw new Error('El área indicada no es válida.');
	}
	if (criterios.busqueda !== undefined && typeof criterios.busqueda !== 'string') {
		throw new Error('El texto de búsqueda debe ser una cadena de caracteres.');
	}
}

function coincideConCiclo(idea: Idea, ciclo: FiltroCiclo): boolean {
	return ciclo === 'todos' || idea.ciclo === ciclo;
}

function coincideConArea(idea: Idea, area: FiltroArea): boolean {
	return area === 'todos' || idea.area === area;
}

function coincideConBusqueda(idea: Idea, terminoNormalizado: string): boolean {
	if (terminoNormalizado.length === 0) {
		return true;
	}
	if (normalizarTexto(idea.titulo).includes(terminoNormalizado)) {
		return true;
	}
	if (normalizarTexto(idea.objetivo).includes(terminoNormalizado)) {
		return true;
	}
	if (normalizarTexto(idea.descripcion).includes(terminoNormalizado)) {
		return true;
	}
	return idea.adaptaciones.some((adaptacion) =>
		normalizarTexto(adaptacion.perfil).includes(terminoNormalizado)
	);
}

export function filtrarIdeas(ideas: readonly Idea[], criterios: CriteriosFiltro = {}): Idea[] {
	validarPrecondiciones(ideas, criterios);

	const ciclo: FiltroCiclo = criterios.ciclo ?? 'todos';
	const area: FiltroArea = criterios.area ?? 'todos';
	const terminoNormalizado = normalizarTexto((criterios.busqueda ?? '').trim());

	return ideas.filter(
		(idea) =>
			coincideConCiclo(idea, ciclo) &&
			coincideConArea(idea, area) &&
			coincideConBusqueda(idea, terminoNormalizado)
	);
}
