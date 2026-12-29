import type { Idea } from './tipos';

export const SEGUNDO_CICLO: Idea[] = [
	{
		id: 'bingo-de-palabras-segundo',
		titulo: 'Bingo de Palabras',
		ciclo: 'segundo',
		area: 'lectoescritura',
		objetivo: 'Reforzar el reconocimiento de vocabulario y la velocidad lectora.',
		descripcion:
			'Crear cartones de bingo con palabras de un campo semántico. El docente dice la palabra o definición y los alumnos la marcan.',
		adaptaciones: [
			{
				perfil: 'Dislexia',
				texto: 'Usar fuente clara (ej. OpenDyslexic). El cartón puede tener palabra y dibujo.'
			},
			{
				perfil: 'TDAH',
				texto: 'El formato de juego rápido mantiene el interés.'
			},
			{
				perfil: 'Dificultades de Aprendizaje',
				texto: 'Jugar en parejas.'
			}
		]
	},
	{
		id: 'creacion-de-comics-segundo',
		titulo: 'Creación de Cómics',
		ciclo: 'segundo',
		area: 'lectoescritura',
		objetivo: 'Desarrollar la escritura creativa, la secuenciación y la síntesis.',
		descripcion:
			'Proporcionar plantillas de cómics en blanco para que creen una historia corta, combinando dibujo y texto en bocadillos.',
		adaptaciones: [
			{
				perfil: 'Dislexia',
				texto: 'El dibujo reduce la ansiedad. Pueden centrarse en diálogos cortos.'
			},
			{
				perfil: 'TEA',
				texto: 'La estructura de viñetas es predecible. Dar el inicio de la historia.'
			},
			{
				perfil: 'TDAH',
				texto: 'Actividad creativa y visualmente atractiva.'
			}
		]
	},
	{
		id: 'el-reportero-del-dia-segundo',
		titulo: 'El Reportero del Día',
		ciclo: 'segundo',
		area: 'lectoescritura',
		objetivo: 'Fomentar la expresión oral, la escucha activa y la organización de información.',
		descripcion:
			'Un estudiante "entrevista" a un compañero (2-3 preguntas) y luego comparte la información con la clase.',
		adaptaciones: [
			{
				perfil: 'TEA',
				texto: 'Proporcionar una lista de preguntas posibles. Llevarlas en una tarjeta.'
			},
			{
				perfil: 'Timidez',
				texto: 'Entrevistar al docente o a un amigo. Compartir en grupo pequeño.'
			},
			{
				perfil: 'Dificultades de Comunicación',
				texto: 'Usar una grabadora para registrar la respuesta.'
			}
		]
	},
	{
		id: 'sopa-de-letras-tematica-segundo',
		titulo: 'Sopa de Letras Temática',
		ciclo: 'segundo',
		area: 'lectoescritura',
		objetivo: 'Mejorar la atención visual y la ortografía de palabras clave.',
		descripcion:
			'Crear sopas de letras relacionadas con el tema de estudio (Ciencias, Sociales) con la lista de palabras visible.',
		adaptaciones: [
			{
				perfil: 'Dislexia',
				texto: 'Palabras solo en horizontal (izquierda-derecha) y vertical (arriba-abajo).'
			},
			{
				perfil: 'TDAH',
				texto: 'Hacerlo un reto por tiempo o en equipos.'
			},
			{
				perfil: 'Disc. Intelectual',
				texto: 'Sopas de letras más pequeñas (6x6) con menos palabras.'
			}
		]
	},
	{
		id: 'problemas-con-lego-segundo',
		titulo: 'Problemas con LEGO',
		ciclo: 'segundo',
		area: 'matematica',
		objetivo:
			'Visualizar y resolver problemas (suma, resta, multiplicación, fracción) de forma manipulativa.',
		descripcion:
			'Se plantea un problema y los estudiantes lo representan con piezas de LEGO (ej. 3 grupos de 4 piezas para 3x4).',
		adaptaciones: [
			{
				perfil: 'Discalculia',
				texto: 'Excelente forma de hacer concretos los conceptos abstractos.'
			},
			{
				perfil: 'TDAH',
				texto: 'Actividad manipulativa que canaliza la necesidad de movimiento.'
			},
			{
				perfil: 'TEA',
				texto: 'Actividad estructurada y lógica. Dar el problema por escrito.'
			}
		]
	},
	{
		id: 'el-mercado-de-las-tablas-segundo',
		titulo: 'El Mercado de las Tablas',
		ciclo: 'segundo',
		area: 'matematica',
		objetivo: 'Memorizar y automatizar las tablas de multiplicar.',
		descripcion:
			'Montar un "mercado" con productos. Para comprar 4 productos de 3€, deben resolver la multiplicación (4x3).',
		adaptaciones: [
			{
				perfil: 'Discalculia',
				texto: 'Tener a mano una tabla pitagórica como apoyo visual.'
			},
			{
				perfil: 'TDAH',
				texto: 'El juego de roles y el movimiento por los "puestos" lo hace dinámico.'
			},
			{
				perfil: 'General',
				texto: 'Contextualizar las matemáticas en una situación cotidiana.'
			}
		]
	},
	{
		id: 'geometria-con-palillos-segundo',
		titulo: 'Geometría con Palillos',
		ciclo: 'segundo',
		area: 'matematica',
		objetivo: 'Identificar y construir formas geométricas planas.',
		descripcion:
			'Con palillos (o pajitas) y plastilina (para uniones), construir las formas geométricas que pida el docente.',
		adaptaciones: [
			{
				perfil: 'Disc. Motora',
				texto: 'Usar pajitas y bolas de plastilina más grandes.'
			},
			{
				perfil: 'Disc. Intelectual',
				texto: 'Proporcionar una plantilla con la forma dibujada para construir encima.'
			},
			{
				perfil: 'TEA',
				texto: 'Actividad estructurada. Seguir un modelo visual paso a paso.'
			}
		]
	},
	{
		id: 'quien-soy-numeros-segundo',
		titulo: '¿Quién soy? (Números)',
		ciclo: 'segundo',
		area: 'matematica',
		objetivo: 'Desarrollar el cálculo mental y la comprensión de las propiedades de los números.',
		descripcion:
			'Un estudiante piensa en un número (1-100). El resto hace preguntas de sí/no ("¿Es par?", "¿Es mayor que 50?").',
		adaptaciones: [
			{
				perfil: 'Dificultades de Aprendizaje',
				texto: 'Tener una tabla numérica (1-100) visible para tachar.'
			},
			{
				perfil: 'TDAH',
				texto: 'Mantener un ritmo ágil. El que adivina es el siguiente.'
			},
			{
				perfil: 'General',
				texto: 'Fomenta el pensamiento estratégico y la eliminación lógica.'
			}
		]
	},
	{
		id: 'buzon-de-las-palabras-bonitas-segundo',
		titulo: 'Buzón de las Palabras Bonitas',
		ciclo: 'segundo',
		area: 'socioemocional',
		objetivo: 'Mejorar el clima del aula y fomentar el aprecio.',
		descripcion:
			'Un buzón en el aula donde los alumnos depositan notas positivas anónimas para sus compañeros. Se leen el viernes.',
		adaptaciones: [
			{
				perfil: 'Dificultad de Escritura',
				texto: 'Pueden hacer un dibujo o dictarle al docente.'
			},
			{
				perfil: 'TEA',
				texto: 'El docente puede sugerir a quién escribir y dar ejemplos de mensajes.'
			},
			{
				perfil: 'General',
				texto: 'Modelar mensajes positivos y constructivos.'
			}
		]
	},
	{
		id: 'role-playing-de-conflictos-segundo',
		titulo: 'Role-Playing de Conflictos',
		ciclo: 'segundo',
		area: 'socioemocional',
		objetivo: 'Ensayar soluciones pacíficas a conflictos comunes.',
		descripcion:
			'Plantear conflictos típicos (dos quieren el mismo columpio). En grupos, representan la escena y ensayan soluciones.',
		adaptaciones: [
			{
				perfil: 'TEA',
				texto: 'Proporcionar un "guion" con frases clave para negociar.'
			},
			{
				perfil: 'TDAH',
				texto: 'La actuación permite canalizar energía e interiorizar pautas.'
			},
			{
				perfil: 'Impulsividad',
				texto: 'Permite "ensayar" la reflexión antes de la acción.'
			}
		]
	},
	{
		id: 'el-termometro-emocional-segundo',
		titulo: 'El Termómetro Emocional',
		ciclo: 'segundo',
		area: 'socioemocional',
		objetivo: 'Aumentar la conciencia sobre la intensidad de las emociones.',
		descripcion:
			'Dibujar un termómetro. Hablar de una emoción (ej. enfado) y situar diferentes situaciones según la intensidad que provocan.',
		adaptaciones: [
			{
				perfil: 'TEA',
				texto: 'Ayuda a entender que las emociones tienen grados. Muy visual.'
			},
			{
				perfil: 'Disc. Intelectual',
				texto: 'Usar caras con expresiones de distinta intensidad.'
			},
			{
				perfil: 'General',
				texto: 'Facilita hablar sobre la proporcionalidad de la reacción emocional.'
			}
		]
	},
	{
		id: 'cadena-de-talentos-segundo',
		titulo: 'Cadena de Talentos',
		ciclo: 'segundo',
		area: 'socioemocional',
		objetivo: 'Fomentar la autoestima y el reconocimiento de habilidades.',
		descripcion:
			'Cada estudiante escribe en una tira de papel algo en lo que es bueno. Se leen y se unen todas las tiras en una cadena que decora el aula.',
		adaptaciones: [
			{
				perfil: 'Baja Autoestima',
				texto: 'El docente y compañeros le ayudan a identificar fortalezas.'
			},
			{
				perfil: 'Dificultad de Escritura',
				texto: 'Pueden dibujarlo.'
			},
			{
				perfil: 'General',
				texto: 'Promueve un ambiente donde se valoran las diversas capacidades.'
			}
		]
	},
	{
		id: 'circuito-de-agilidad-segundo',
		titulo: 'Circuito de Agilidad',
		ciclo: 'segundo',
		area: 'sensorial',
		objetivo: 'Mejorar la coordinación motora gruesa, equilibrio y planificación motora.',
		descripcion:
			'Diseñar un circuito (saltar aros, caminar sobre línea, reptar, lanzar pelota) en el patio o gimnasio.',
		adaptaciones: [
			{
				perfil: 'TDAH',
				texto: 'Excelente para liberar energía. Se puede cronometrar.'
			},
			{
				perfil: 'Disc. Motora',
				texto: 'Adaptar las estaciones (ej. lanzar desde silla).'
			},
			{
				perfil: 'TEA',
				texto: 'Presentar el circuito visualmente con pictogramas de cada estación.'
			}
		]
	},
	{
		id: 'modelado-con-arcilla-segundo',
		titulo: 'Modelado con Arcilla',
		ciclo: 'segundo',
		area: 'sensorial',
		objetivo: 'Fortalecer los músculos de las manos y desarrollar la creatividad 3D.',
		descripcion:
			'Proporcionar arcilla o plastilina para modelar figuras (tema libre o de estudio).',
		adaptaciones: [
			{
				perfil: 'Hipersensibilidad Táctil',
				texto: 'Ofrecer herramientas de modelado para evitar el contacto directo.'
			},
			{
				perfil: 'Dificultades de Aprendizaje',
				texto: 'Seguir un tutorial visual paso a paso.'
			}
		]
	},
	{
		id: 'dictado-en-la-espalda-segundo',
		titulo: 'Dictado en la Espalda',
		ciclo: 'segundo',
		area: 'sensorial',
		objetivo: 'Estimular el sentido del tacto y la conciencia corporal.',
		descripcion:
			'En parejas, un alumno "dibuja" con el dedo una letra, número o forma en la espalda del compañero, que debe adivinar.',
		adaptaciones: [
			{
				perfil: 'TDAH',
				texto: 'Actividad calmante que requiere concentración. Turnos cortos.'
			},
			{
				perfil: 'TEA',
				texto: 'Asegurarse de que el contacto físico sea bien recibido. Empezar con formas simples.'
			}
		]
	},
	{
		id: 'papiroflexia-sencilla-segundo',
		titulo: 'Papiroflexia Sencilla',
		ciclo: 'segundo',
		area: 'sensorial',
		objetivo: 'Desarrollar la precisión manual y el seguimiento de instrucciones visuales.',
		descripcion:
			'Seguir, paso a paso, las instrucciones (vídeo o diagramas) para crear una figura de papiroflexia simple (barco, perro).',
		adaptaciones: [
			{
				perfil: 'Dificultades de Aprendizaje',
				texto: 'El docente modela cada paso. Trabajar en parejas.'
			},
			{
				perfil: 'Disc. Motora',
				texto: 'Usar papeles más grandes para facilitar los pliegues.'
			},
			{
				perfil: 'TEA',
				texto: 'Tarea secuenciada y predecible que puede ser gratificante.'
			}
		]
	}
];
