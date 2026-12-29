export interface PilarTesis {
	nombre: string;
	idea: string;
	enLaApp: string;
	actividad: string;
	imagen: string;
}

export const TESIS = {
	titulo:
		'Diseño Universal para el Aprendizaje: Recurso Digital para la Atención de Estudiantes con Necesidades Educativas Especiales en el Liceo de Tecnología Industrial',
	autora: 'Nohemy Carreño',
	oficioAutora: 'Terapeuta Psicosocial',
	desarrollador: 'Luis Peña',
	oficioDesarrollador: 'Desarrollador de Software'
} as const;

export const PILARES: PilarTesis[] = [
	{
		nombre: 'Diseño Universal para el Aprendizaje',
		idea: 'La clase se planifica desde el inicio para todo el grupo: la información llega en varios formatos y cada estudiante puede responder de más de una manera.',
		enLaApp:
			'Una misma cantidad se ve en los dedos de la mano, se dibuja, se escribe en número y se escribe en palabra.',
		actividad: 'Conteo con los dedos',
		imagen: '/miniaturas/conteo-es.webp'
	},
	{
		nombre: 'Teoría cognitivo-conductual',
		idea: 'Con las autoinstrucciones de Meichenbaum, el estudiante aprende a guiarse a sí mismo: primero acompañado y en voz alta, después solo y en silencio. Así aborda la tarea paso a paso y maneja la impulsividad.',
		enLaApp: 'El estudiante anota sus tareas del día y marca cada una al terminarla.',
		actividad: 'Mis Tareas de Hoy',
		imagen: '/miniaturas/tareas.webp'
	},
	{
		nombre: 'Teoría conductista',
		idea: 'En la economía de fichas, basada en el refuerzo positivo de B. F. Skinner, el estudiante gana una ficha por cada avance y luego la cambia por un premio acordado.',
		enLaApp: 'Las actividades llevan al pie el espacio «¡Gana tu ficha aquí!» para premiar el esfuerzo.',
		actividad: 'Emociones con Lupa',
		imagen: '/miniaturas/lupa.webp'
	}
];
