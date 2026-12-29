import { PRIMER_CICLO } from './primerCiclo';
import { SEGUNDO_CICLO } from './segundoCiclo';
import { TERCER_CICLO } from './tercerCiclo';
import type { DefinicionArea, DefinicionCiclo, Idea } from './tipos';

export const CICLOS: DefinicionCiclo[] = [
	{ id: 'primero', nombre: 'Primer Ciclo', grados: '1º y 2º Grado' },
	{ id: 'segundo', nombre: 'Segundo Ciclo', grados: '3º y 4º Grado' },
	{ id: 'tercero', nombre: 'Tercer Ciclo', grados: '5º y 6º Grado' }
];

export const AREAS: DefinicionArea[] = [
	{ id: 'lectoescritura', nombre: 'Lectoescritura y Comunicación' },
	{ id: 'matematica', nombre: 'Pensamiento Lógico-Matemático' },
	{ id: 'socioemocional', nombre: 'Habilidades Socioemocionales' },
	{ id: 'sensorial', nombre: 'Desarrollo Sensorial y Motor' }
];

export const IDEAS: Idea[] = [...PRIMER_CICLO, ...SEGUNDO_CICLO, ...TERCER_CICLO];
