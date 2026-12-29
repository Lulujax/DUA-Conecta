import type { Idea } from './tipos';

export const TERCER_CICLO: Idea[] = [
	{
		id: 'debate-organizado-tercero',
		titulo: 'Debate Organizado',
		ciclo: 'tercero',
		area: 'lectoescritura',
		objetivo: 'Desarrollar la argumentación, la escucha respetuosa y la expresión oral formal.',
		descripcion:
			'Proponer un tema (ej. "¿Deberían los niños tener móvil?"). Dividir en grupos (a favor/en contra) para preparar argumentos y debatir.',
		adaptaciones: [
			{
				perfil: 'TEA',
				texto: 'Proporcionar estructura clara. Darle un rol específico (buscar datos, tomar notas).'
			},
			{
				perfil: 'TDAH',
				texto: 'El formato dinámico es atractivo. Asignar rol de moderador del tiempo.'
			},
			{
				perfil: 'Dificultades de Expresión',
				texto: 'Permitir llevar argumentos escritos en tarjetas.'
			}
		]
	},
	{
		id: 'creacion-de-un-blog-de-aula-tercero',
		titulo: 'Creación de un Blog de Aula',
		ciclo: 'tercero',
		area: 'lectoescritura',
		objetivo: 'Fomentar la escritura con un propósito real y aprender herramientas digitales.',
		descripcion:
			'Crear un blog gratuito (Blogger) donde los alumnos escriben entradas sobre temas trabajados, reseñas de libros, etc.',
		adaptaciones: [
			{
				perfil: 'Dislexia/Disgrafía',
				texto: 'Usar correctores ortográficos y software de dictado a texto.'
			},
			{
				perfil: 'TDAH',
				texto: 'Encargarse de la parte multimedia (buscar imágenes, grabar vídeos).'
			},
			{
				perfil: 'General',
				texto: 'Escribir para una audiencia real (familias) aumenta la motivación.'
			}
		]
	},
	{
		id: 'mapas-mentales-de-textos-tercero',
		titulo: 'Mapas Mentales de Textos',
		ciclo: 'tercero',
		area: 'lectoescritura',
		objetivo: 'Mejorar la comprensión lectora y la capacidad de sintetizar información.',
		descripcion:
			'Tras leer un texto, crear un mapa mental que resuma las ideas principales usando palabras clave, dibujos y colores.',
		adaptaciones: [
			{
				perfil: 'Dislexia',
				texto: 'Herramienta fantástica por ser visual y no requerir redacción extensa.'
			},
			{
				perfil: 'TDAH',
				texto: 'La naturaleza creativa y no lineal es más atractiva que un resumen.'
			},
			{
				perfil: 'Dificultades de Aprendizaje',
				texto: 'Proporcionar la idea central ya escrita en el medio.'
			}
		]
	},
	{
		id: 'el-juego-del-tabu-tercero',
		titulo: 'El Juego del Tabú',
		ciclo: 'tercero',
		area: 'lectoescritura',
		objetivo: 'Ampliar el vocabulario y desarrollar la capacidad de definir conceptos.',
		descripcion:
			'Un estudiante debe lograr que su equipo adivine una palabra (ej. "planeta") sin usar una lista de palabras "tabú" (ej. "Tierra", "espacio").',
		adaptaciones: [
			{
				perfil: 'Dificultades de Aprendizaje',
				texto: 'Reducir el número de palabras tabú o permitir gestos.'
			},
			{
				perfil: 'TEA',
				texto: 'Jugar en grupo pequeño. Las reglas claras dan seguridad.'
			},
			{
				perfil: 'General',
				texto: 'Fomenta la flexibilidad mental y la búsqueda de sinónimos.'
			}
		]
	},
	{
		id: 'proyecto-el-restaurante-tercero',
		titulo: 'Proyecto "El Restaurante"',
		ciclo: 'tercero',
		area: 'matematica',
		objetivo: 'Aplicar operaciones matemáticas (decimales, porcentajes) en un contexto realista.',
		descripcion:
			'En grupos, diseñan un menú con precios. Reciben "clientes", calculan la cuenta, aplican % de propina y dan el cambio.',
		adaptaciones: [
			{
				perfil: 'Discalculia',
				texto: 'Permitir el uso de calculadora. Usar plantillas para organizar la cuenta.'
			},
			{
				perfil: 'TDAH',
				texto: 'Roles activos (camarero, cajero) muy motivadores.'
			},
			{
				perfil: 'Dificultades de Aprendizaje',
				texto: 'Empezar con menús con precios sin decimales.'
			}
		]
	},
	{
		id: 'batalla-naval-de-coordenadas-tercero',
		titulo: 'Batalla Naval de Coordenadas',
		ciclo: 'tercero',
		area: 'matematica',
		objetivo: 'Practicar el uso de coordenadas en un plano cartesiano.',
		descripcion:
			'Jugar a "Hundir la flota" en un plano cartesiano (eje X e Y). Deben nombrar coordenadas para "tocar" los barcos.',
		adaptaciones: [
			{
				perfil: 'Dificultades de Aprendizaje',
				texto: 'Usar solo el primer cuadrante (números positivos).'
			},
			{
				perfil: 'TEA',
				texto: 'Juego por turnos con reglas muy claras y predecibles.'
			},
			{
				perfil: 'General',
				texto: 'El formato de juego aumenta la motivación.'
			}
		]
	},
	{
		id: 'el-misterio-de-la-medida-tercero',
		titulo: 'El Misterio de la Medida',
		ciclo: 'tercero',
		area: 'matematica',
		objetivo: 'Estimar y medir longitudes, masas y capacidades.',
		descripcion:
			'Plantear un reto ("¿Cuánto mide el perímetro del patio?"). Los grupos estiman y luego usan instrumentos de medida para comprobar.',
		adaptaciones: [
			{
				perfil: 'TDAH',
				texto: 'Actividad activa, manipulativa y con movimiento.'
			},
			{
				perfil: 'Disc. Intelectual',
				texto: 'Centrarse en una sola unidad de medida. Mucho modelado.'
			},
			{
				perfil: 'General',
				texto: 'Fomenta el método científico (hipótesis, experimentación).'
			}
		]
	},
	{
		id: 'sudokus-y-kenken-tercero',
		titulo: 'Sudokus y KenKen',
		ciclo: 'tercero',
		area: 'matematica',
		objetivo: 'Desarrollar el razonamiento lógico, la deducción y la perseverancia.',
		descripcion:
			'Proporcionar puzzles lógicos como Sudokus (adaptados, 4x4 o 6x6) o KenKen (que combinan lógica y aritmética).',
		adaptaciones: [
			{
				perfil: 'TDAH',
				texto: 'Empezar con puzzles muy fáciles para asegurar el éxito inicial.'
			},
			{
				perfil: 'Altas Capacidades',
				texto: 'Ofrecer versiones más complejas como desafío.'
			},
			{
				perfil: 'Dificultades de Aprendizaje',
				texto: 'Resolver el primero en grupo, verbalizando el pensamiento.'
			}
		]
	},
	{
		id: 'asamblea-de-aula-tercero',
		titulo: 'Asamblea de Aula',
		ciclo: 'tercero',
		area: 'socioemocional',
		objetivo: 'Fomentar la participación democrática y la resolución de problemas colectiva.',
		descripcion:
			'Una vez a la semana, celebrar una asamblea para discutir temas, proponer mejoras o resolver conflictos, con roles (moderador, secretario).',
		adaptaciones: [
			{
				perfil: 'TEA',
				texto: 'Reglas claras y roles definidos dan seguridad. Usar tarjetas para pedir turno.'
			},
			{
				perfil: 'Timidez',
				texto: 'El rol de secretario permite participar sin hablar en público.'
			},
			{
				perfil: 'TDAH',
				texto: 'El rol de moderador del tiempo ayuda a mantenerse implicado.'
			}
		]
	},
	{
		id: 'proyecto-de-aprendizaje-servicio-tercero',
		titulo: 'Proyecto de Aprendizaje-Servicio',
		ciclo: 'tercero',
		area: 'socioemocional',
		objetivo: 'Desarrollar la empatía, la responsabilidad cívica y el trabajo en equipo.',
		descripcion:
			'La clase identifica una necesidad (ej. el patio necesita plantas) y diseña y ejecuta un proyecto para solucionarlo.',
		adaptaciones: [
			{
				perfil: 'General',
				texto: 'Muy inclusivo, cada uno aporta desde sus fortalezas (dibujar, investigar).'
			},
			{
				perfil: 'TDAH',
				texto: 'Permite canalizar energía en un proyecto con un fin tangible.'
			},
			{
				perfil: 'TEA',
				texto: 'Asignar una tarea específica y bien definida dentro del proyecto.'
			}
		]
	},
	{
		id: 'circulo-de-cumplidos-tercero',
		titulo: 'Círculo de Cumplidos',
		ciclo: 'tercero',
		area: 'socioemocional',
		objetivo: 'Mejorar la autoestima y las relaciones, aprendiendo a dar y recibir feedback positivo.',
		descripcion:
			'Cada estudiante tiene una hoja en la espalda. Los demás se levantan y escriben algo positivo de esa persona. Al final, cada uno lo lee.',
		adaptaciones: [
			{
				perfil: 'General',
				texto: 'Actividad potente para la cohesión. El docente participa y modela.'
			},
			{
				perfil: 'Ansiedad Social',
				texto: 'Escribir en la espalda reduce la presión del cara a cara.'
			}
		]
	},
	{
		id: 'el-diario-de-emociones-tercero',
		titulo: 'El Diario de Emociones',
		ciclo: 'tercero',
		area: 'socioemocional',
		objetivo: 'Fomentar la introspección, el autoconocimiento y la expresión escrita de sentimientos.',
		descripcion:
			'Un cuaderno privado donde, al final del día/semana, escriben o dibujan cómo se han sentido y por qué.',
		adaptaciones: [
			{
				perfil: 'Dificultad de Escritura',
				texto: 'Usar emoticonos, colores o dibujos.'
			},
			{
				perfil: 'TEA',
				texto: 'Dar una plantilla con frases para completar ("Hoy me sentí ___ cuando ___").'
			},
			{
				perfil: 'General',
				texto: 'Ofrecer la posibilidad (no obligación) de compartirlo con el docente.'
			}
		]
	},
	{
		id: 'creacion-de-maquetas-tercero',
		titulo: 'Creación de Maquetas',
		ciclo: 'tercero',
		area: 'sensorial',
		objetivo: 'Desarrollar la motricidad fina de precisión, la planificación y la visión espacial.',
		descripcion:
			'En grupos, construir maquetas relacionadas con temas de estudio (sistema solar, ecosistema) usando materiales reciclados.',
		adaptaciones: [
			{
				perfil: 'Disc. Motora',
				texto: 'Asignar tareas como pintar fondos. Usar pegamento en barra.'
			},
			{
				perfil: 'TDAH',
				texto: 'Actividad manipulativa y creativa con un producto tangible.'
			},
			{
				perfil: 'General',
				texto: 'Fomenta el trabajo en equipo y la distribución de tareas.'
			}
		]
	},
	{
		id: 'coreografia-en-grupo-tercero',
		titulo: 'Coreografía en Grupo',
		ciclo: 'tercero',
		area: 'sensorial',
		objetivo: 'Mejorar la coordinación gruesa, el ritmo, la memoria motora y la cooperación.',
		descripcion:
			'En pequeños grupos, eligen una canción y crean una coreografía sencilla, coordinando sus movimientos.',
		adaptaciones: [
			{
				perfil: 'Disc. Motora',
				texto: 'Participar desde una silla (movimientos parte superior) o ser el "DJ".'
			},
			{
				perfil: 'TEA',
				texto: 'Preferir movimientos repetitivos. Un compañero puede ser su "espejo".'
			},
			{
				perfil: 'TDAH',
				texto: 'Excelente para el movimiento y la expresión corporal.'
			}
		]
	},
	{
		id: 'experimentos-cientificos-hands-on-tercero',
		titulo: 'Experimentos Científicos "Hands-On"',
		ciclo: 'tercero',
		area: 'sensorial',
		objetivo: 'Fomentar la curiosidad y el aprendizaje a través de la manipulación.',
		descripcion:
			'Realizar experimentos sencillos que requieran manipulación (volcán de bicarbonato, circuito eléctrico simple).',
		adaptaciones: [
			{
				perfil: 'General',
				texto: 'El aprendizaje multisensorial (ver, tocar) beneficia a todos.'
			},
			{
				perfil: 'TDAH',
				texto: 'La naturaleza práctica y sorprendente capta su atención.'
			},
			{
				perfil: 'Disc. Intelectual',
				texto: 'Seguir una guía visual con pictogramas de cada paso.'
			}
		]
	},
	{
		id: 'mecanografia-y-herramientas-digitales-tercero',
		titulo: 'Mecanografía y Herramientas Digitales',
		ciclo: 'tercero',
		area: 'sensorial',
		objetivo: 'Desarrollar la motricidad fina de los dedos y adquirir una habilidad digital.',
		descripcion:
			'Usar programas o juegos online gratuitos de mecanografía para practicar la colocación de los dedos y la velocidad.',
		adaptaciones: [
			{
				perfil: 'Disgrafía',
				texto: 'Alternativa fundamental a la escritura manual. Mejora la autoestima.'
			},
			{
				perfil: 'TDAH',
				texto: 'El formato de juego (carreras) lo hace entretenido.'
			},
			{
				perfil: 'General',
				texto: 'Habilidad práctica y esencial para el futuro académico.'
			}
		]
	}
];
