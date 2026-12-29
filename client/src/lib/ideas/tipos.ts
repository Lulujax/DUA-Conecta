export type Ciclo = 'primero' | 'segundo' | 'tercero';

export type Area = 'lectoescritura' | 'matematica' | 'socioemocional' | 'sensorial';

export type FiltroCiclo = Ciclo | 'todos';

export type FiltroArea = Area | 'todos';

export interface Adaptacion {
	perfil: string;
	texto: string;
}

export interface Idea {
	id: string;
	titulo: string;
	ciclo: Ciclo;
	area: Area;
	objetivo: string;
	descripcion: string;
	adaptaciones: Adaptacion[];
}

export interface DefinicionCiclo {
	id: Ciclo;
	nombre: string;
	grados: string;
}

export interface DefinicionArea {
	id: Area;
	nombre: string;
}

export interface CriteriosFiltro {
	ciclo?: FiltroCiclo;
	area?: FiltroArea;
	busqueda?: string;
}
