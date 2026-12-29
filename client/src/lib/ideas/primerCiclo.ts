import type { Idea } from './tipos';

export const PRIMER_CICLO: Idea[] = [
	{
		id: 'caja-de-arena-de-letras-primero',
		titulo: 'Caja de Arena de Letras',
		ciclo: 'primero',
		area: 'lectoescritura',
		objetivo: 'Reconocer la forma de las letras y asociarlas con su sonido a través del tacto.',
		descripcion:
			'En una bandeja con arena (o sal, harina), los estudiantes trazan las letras que ven en una tarjeta o que indica el docente, diciendo su sonido.',
		adaptaciones: [
			{
				perfil: 'TEA',
				texto: 'Usar materiales sensoriales de su agrado. Proporcionar modelo visual claro.'
			},
			{
				perfil: 'TDAH',
				texto: 'Permitir que lo hagan de pie. Usar temporizadores visuales cortos.'
			},
			{
				perfil: 'Dislexia',
				texto: 'Enfocarse en el sonido. Trazar con dos dedos para mayor estímulo.'
			},
			{
				perfil: 'Disc. Intelectual',
				texto: 'Trabajar con una letra a la vez, repitiendo. Guiar su mano.'
			}
		]
	},
	{
		id: 'pescando-rimas-primero',
		titulo: 'Pescando Rimas',
		ciclo: 'primero',
		area: 'lectoescritura',
		objetivo: 'Desarrollar la conciencia fonológica identificando palabras que riman.',
		descripcion:
			'Preparar "peces" de cartulina con imágenes. Los estudiantes "pescan" dos peces con una caña (imán/velcro) y dicen si riman.',
		adaptaciones: [
			{
				perfil: 'TEA',
				texto: 'Presentar pocas opciones a la vez. Usar pictogramas claros.'
			},
			{
				perfil: 'TDAH',
				texto: 'Hacerlo un juego de movimiento, esparciendo los peces por el suelo.'
			},
			{
				perfil: 'Disc. Intelectual',
				texto: 'Empezar con rimas muy evidentes (casa-taza). Apoyo verbal.'
			}
		]
	},
	{
		id: 'cuentos-con-pictogramas-primero',
		titulo: 'Cuentos con Pictogramas',
		ciclo: 'primero',
		area: 'lectoescritura',
		objetivo: 'Fomentar la comprensión lectora y la secuenciación de historias.',
		descripcion:
			'Tras leer un cuento corto, los estudiantes ordenan tarjetas con pictogramas que representan la historia.',
		adaptaciones: [
			{
				perfil: 'TEA',
				texto: 'Ideal por ser visual. Usar una plantilla numerada para ordenar.'
			},
			{
				perfil: 'Dislexia',
				texto: 'El apoyo visual reduce la carga de decodificación.'
			},
			{
				perfil: 'Dificultades de Aprendizaje',
				texto: 'Trabajar en parejas o pequeño grupo.'
			}
		]
	},
	{
		id: 'el-dado-de-las-historias-primero',
		titulo: 'El Dado de las Historias',
		ciclo: 'primero',
		area: 'lectoescritura',
		objetivo: 'Estimular la expresión oral y la creatividad.',
		descripcion:
			'Un dado grande con imágenes (personaje, lugar, objeto). El niño lanza el dado y empieza una historia con ese elemento.',
		adaptaciones: [
			{
				perfil: 'TEA',
				texto: 'Ofrecer frases de inicio predefinidas ("Había una vez...").'
			},
			{
				perfil: 'TDAH',
				texto: 'Permite movimiento y espontaneidad. Hacerlo en equipos.'
			},
			{
				perfil: 'Dificultades de Comunicación',
				texto: 'Pueden señalar y usar gestos; el docente expande la idea.'
			}
		]
	},
	{
		id: 'torres-de-conteo-primero',
		titulo: 'Torres de Conteo',
		ciclo: 'primero',
		area: 'matematica',
		objetivo: 'Practicar el conteo y la correspondencia uno a uno.',
		descripcion:
			'Los estudiantes lanzan un dado y construyen una torre con ese número de bloques.',
		adaptaciones: [
			{
				perfil: 'TDAH',
				texto: 'Actividad manipulativa y breve que mantiene el interés.'
			},
			{
				perfil: 'Disc. Intelectual',
				texto: 'Usar dados con puntos. El docente cuenta con ellos.'
			},
			{
				perfil: 'Dificultades de Aprendizaje',
				texto: 'Usar una plantilla con círculos para colocar los bloques.'
			}
		]
	},
	{
		id: 'clasificacion-de-botones-primero',
		titulo: 'Clasificación de Botones',
		ciclo: 'primero',
		area: 'matematica',
		objetivo: 'Desarrollar habilidades de clasificación por atributos (color, forma, tamaño).',
		descripcion:
			'Clasificar un recipiente grande de botones variados en contenedores más pequeños según un criterio.',
		adaptaciones: [
			{
				perfil: 'TEA',
				texto: 'Actividad estructurada y calmante. Usar etiquetas visuales en los contenedores.'
			},
			{
				perfil: 'Disc. Intelectual',
				texto: 'Empezar con un solo criterio (color) y dos opciones (rojo/azul).'
			},
			{
				perfil: 'TDAH',
				texto: 'Hacerlo una carrera contra el tiempo para clasificar 10 botones.'
			}
		]
	},
	{
		id: 'patrones-con-cuentas-primero',
		titulo: 'Patrones con Cuentas',
		ciclo: 'primero',
		area: 'matematica',
		objetivo: 'Identificar, continuar y crear patrones simples (AB, ABC).',
		descripcion:
			'Usando cuentas de colores y cordones, los estudiantes copian un patrón de una tarjeta modelo y luego lo continúan.',
		adaptaciones: [
			{
				perfil: 'TEA',
				texto: 'Usar varilla rígida si la motricidad fina es un desafío.'
			},
			{
				perfil: 'Dificultades de Aprendizaje',
				texto: 'Empezar con patrones simples (AB) y apoyo verbal.'
			},
			{
				perfil: 'Disc. Intelectual',
				texto: 'El docente inicia el patrón, el estudiante añade la siguiente cuenta.'
			}
		]
	},
	{
		id: 'la-tienda-de-juguetes-primero',
		titulo: 'La Tienda de Juguetes',
		ciclo: 'primero',
		area: 'matematica',
		objetivo: 'Introducir conceptos de compra-venta y el valor del dinero.',
		descripcion:
			'Montar una "tienda" con objetos con precios simples (1, 2, 5). Los estudiantes usan monedas de juguete para "comprar".',
		adaptaciones: [
			{
				perfil: 'TDAH',
				texto: 'Rol activo de comprador/vendedor. Permite movimiento.'
			},
			{
				perfil: 'Disc. Intelectual',
				texto: 'Usar solo monedas de "1", para correspondencia directa.'
			},
			{
				perfil: 'General',
				texto: 'Conecta las matemáticas con la vida real de forma lúdica.'
			}
		]
	},
	{
		id: 'el-monstruo-de-las-emociones-primero',
		titulo: 'El Monstruo de las Emociones',
		ciclo: 'primero',
		area: 'socioemocional',
		objetivo: 'Identificar y nombrar emociones básicas.',
		descripcion:
			'Usar botes de colores (basado en el libro). Al hablar de una situación, los niños ponen un pompón del color de la emoción en el bote.',
		adaptaciones: [
			{
				perfil: 'TEA',
				texto: 'Muy visual y concreto. Usar tarjetas con caras que expresen la emoción.'
			},
			{
				perfil: 'Dificultades de Comunicación',
				texto: 'Pueden señalar el bote o la tarjeta.'
			},
			{
				perfil: 'General',
				texto: 'Ayuda a crear un vocabulario emocional.'
			}
		]
	},
	{
		id: 'el-ovillo-de-la-amistad-primero',
		titulo: 'El Ovillo de la Amistad',
		ciclo: 'primero',
		area: 'socioemocional',
		objetivo: 'Fomentar la cohesión grupal y el aprecio.',
		descripcion:
			'En círculo, un estudiante dice algo positivo de un compañero y le lanza un ovillo de lana, formando una telaraña que conecta al grupo.',
		adaptaciones: [
			{
				perfil: 'TEA',
				texto: 'Hacer en grupo pequeño. Dar ejemplos de cumplidos ("Me gusta...").'
			},
			{
				perfil: 'TDAH',
				texto: 'La acción de lanzar mantiene la atención.'
			},
			{
				perfil: 'Timidez',
				texto: 'El docente puede ayudar a encontrar algo positivo que decir.'
			}
		]
	},
	{
		id: 'como-te-ayudo-primero',
		titulo: '¿Cómo te Ayudo?',
		ciclo: 'primero',
		area: 'socioemocional',
		objetivo: 'Desarrollar la empatía y las conductas prosociales.',
		descripcion:
			'Presentar tarjetas con situaciones (niño se cae, no alcanza algo). Preguntar al grupo: "¿Qué le pasa? ¿Cómo le ayudamos?".',
		adaptaciones: [
			{
				perfil: 'TEA',
				texto: 'Usar "historias sociales" cortas que expliquen la respuesta esperada.'
			},
			{
				perfil: 'Disc. Intelectual',
				texto: 'Representar las situaciones (role-playing) para hacerlo concreto.'
			}
		]
	},
	{
		id: 'semaforo-de-la-conducta-primero',
		titulo: 'Semáforo de la Conducta',
		ciclo: 'primero',
		area: 'socioemocional',
		objetivo: 'Fomentar el autocontrol y la autorregulación.',
		descripcion:
			'Usar un semáforo visual. Rojo: "Paro, respiro". Amarillo: "Pienso en el problema y solución". Verde: "Actúo".',
		adaptaciones: [
			{
				perfil: 'TDAH',
				texto: 'Estrategia visual clara para manejar la impulsividad.'
			},
			{
				perfil: 'TEA',
				texto: 'Ofrece una secuencia predecible y lógica para situaciones sociales.'
			},
			{
				perfil: 'General',
				texto: 'Herramienta útil para toda la clase en resolución de conflictos.'
			}
		]
	},
	{
		id: 'camino-sensorial-primero',
		titulo: 'Camino Sensorial',
		ciclo: 'primero',
		area: 'sensorial',
		objetivo: 'Estimular el sentido del tacto y el equilibrio.',
		descripcion:
			'Crear un camino en el suelo con diferentes texturas (alfombra, cartón, plástico de burbujas) para recorrerlo descalzos.',
		adaptaciones: [
			{
				perfil: 'TEA',
				texto: 'Permitir que toquen primero con las manos. Respetar si alguna textura genera rechazo.'
			},
			{
				perfil: 'TDAH',
				texto: 'Incluir tramos que requieran saltar o mantener el equilibrio.'
			},
			{
				perfil: 'Disc. Motora',
				texto: 'Ofrecer apoyo físico (la mano del docente, una barra).'
			}
		]
	},
	{
		id: 'pintura-con-dedos-primero',
		titulo: 'Pintura con Dedos',
		ciclo: 'primero',
		area: 'sensorial',
		objetivo: 'Desarrollar la motricidad fina y la integración sensorial.',
		descripcion:
			'Usar pintura de dedos sobre un papel grande, de forma libre o con consignas simples ("dibuja círculos").',
		adaptaciones: [
			{
				perfil: 'TEA',
				texto: 'Para hipersensibilidad táctil, ofrecer pinceles o esponjas como alternativa.'
			},
			{
				perfil: 'Disc. Intelectual',
				texto: 'Dibujar una forma simple para que ellos la "rellenen".'
			}
		]
	},
	{
		id: 'ensartar-y-abrochar-primero',
		titulo: 'Ensartar y Abrochar',
		ciclo: 'primero',
		area: 'sensorial',
		objetivo: 'Mejorar la coordinación ojo-mano y la motricidad fina.',
		descripcion:
			'Preparar tableros con cordones para ensartar y diferentes tipos de broches, cremalleras y botones grandes.',
		adaptaciones: [
			{
				perfil: 'Disc. Motora',
				texto: 'Usar cordones con punta rígida y cuentas grandes. Empezar con velcro.'
			},
			{
				perfil: 'TDAH',
				texto: 'Convertirlo en un desafío cronometrado.'
			}
		]
	},
	{
		id: 'juego-del-espejo-primero',
		titulo: 'Juego del Espejo',
		ciclo: 'primero',
		area: 'sensorial',
		objetivo: 'Desarrollar la conciencia corporal y la imitación motora.',
		descripcion:
			'En parejas, un "líder" hace movimientos lentos y el "reflejo" debe imitarlos exactamente.',
		adaptaciones: [
			{
				perfil: 'TEA',
				texto: 'El docente puede ser el líder al principio, con movimientos claros.'
			},
			{
				perfil: 'TDAH',
				texto: 'Alternar los roles rápidamente. Incluir movimientos de todo el cuerpo.'
			}
		]
	}
];
