export interface PlantillaMuestra {
	nombre: string;
	area: string;
	imagen: string;
}

export const PLANTILLAS_MUESTRA: PlantillaMuestra[] = [
	{ nombre: 'Emociones con Lupa', area: 'Conducta', imagen: '/miniaturas/lupa.webp' },
	{ nombre: 'El Dado de las Historias', area: 'Lectoescritura', imagen: '/miniaturas/dado.webp' },
	{ nombre: '¿Cómo te ayudo?', area: 'Conducta', imagen: '/miniaturas/ayuda.webp' },
	{ nombre: 'Suma 2 Cifras', area: 'Matemáticas', imagen: '/miniaturas/suma-2.webp' },
	{ nombre: 'BINGO de Palabras', area: 'Lectoescritura', imagen: '/miniaturas/bingo.webp' },
	{ nombre: 'El Monstruo de las Emociones', area: 'Conducta', imagen: '/miniaturas/monstruo.webp' },
	{ nombre: '¿Qué hora es?', area: 'Matemáticas', imagen: '/miniaturas/relojes.webp' },
	{ nombre: 'Mis Tareas de Hoy', area: 'Conducta', imagen: '/miniaturas/tareas.webp' }
];
