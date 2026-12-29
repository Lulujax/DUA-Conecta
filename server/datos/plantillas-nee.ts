import type { ElementoPlantilla, PlantillaBase } from '../src/modules/plantillas/siembra';

const ANCHO_HOJA = 700;
const ALTO_HOJA = 990;
const MARGEN = 40;
const ANCHO_UTIL = ANCHO_HOJA - MARGEN * 2;
const Y_LIMITE_CREDITO = 962;
const FUENTE = 'Arial';
const INTERLINEADO = 1.4;
const COLOR_NEGRO = '#000000';
const COLOR_TRAZO_GUIA = '#BBBBBB';

const PICTOGRAMAS = {
  ayuda: 12252,
  bano: 6929,
  agua: 2248,
  descansar: 3299,
  si: 5584,
  no: 5526,
  terminar: 28429,
  esperar: 8109,
  ruido: 36165,
  meDuele: 2367,
  quiero: 5441,
  mas: 3220,
  matematicas: 10260,
  recreo: 27339,
  comer: 2349,
  casa: 2317,
  mirar: 6564,
  pensar: 8661,
  escribir: 2380,
  revisar: 6998,
  yo: 2617,
  jugar: 2439,
  contento: 3245,
  tranquilo: 37828,
  nervioso: 38930,
  molesto: 2374,
  muyMolesto: 21820,
  sol: 2798,
  pan: 2494,
  gato: 7114,
  pelota: 3241,
  mesa: 3129,
  luna: 2933,
  leer: 7141,
  dibujar: 8088,
  hablar: 6517,
  premio: 26845
} as const;

const IDS_PICTOGRAMAS_PERMITIDOS = new Set<number>(Object.values(PICTOGRAMAS));

type TipoFormaPermitida =
  | 'rectangle'
  | 'rounded'
  | 'circle'
  | 'triangle'
  | 'diamond'
  | 'star'
  | 'heart'
  | 'line'
  | 'dashed'
  | 'arrow';

type AlineacionTexto = 'left' | 'center' | 'right';

interface OpcionesTexto {
  content: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fontSize: number;
  isBold?: boolean;
  textAlign?: AlineacionTexto;
  z?: number;
  group?: number;
}

interface OpcionesForma {
  shapeType: TipoFormaPermitida;
  x: number;
  y: number;
  width: number;
  height: number;
  stroke?: string;
  strokeWidth?: number;
  fill?: string;
  rotation?: number;
  z?: number;
  group?: number;
}

interface OpcionesPictograma {
  pictogram: number;
  x: number;
  y: number;
  lado: number;
  z?: number;
  group?: number;
}

interface OpcionesTrazo {
  x: number;
  y: number;
  width: number;
  height: number;
  points: number[];
  stroke: string;
  strokeWidth: number;
  z?: number;
  group?: number;
}

interface PuntoRelativo {
  x: number;
  y: number;
}

interface ConstructorHoja {
  nuevoGrupo(): number;
  agregarTexto(opciones: OpcionesTexto): void;
  agregarForma(opciones: OpcionesForma): void;
  agregarPictograma(opciones: OpcionesPictograma): void;
  agregarTrazo(opciones: OpcionesTrazo): void;
  obtenerElementos(): ElementoPlantilla[];
}

function validarCaja(x: number, y: number, width: number, height: number): void {
  if (
    !Number.isFinite(x) ||
    !Number.isFinite(y) ||
    !Number.isFinite(width) ||
    !Number.isFinite(height)
  ) {
    throw new Error('Las medidas del elemento deben ser números finitos.');
  }
  if (width < 0 || height < 0) {
    throw new Error('El ancho y el alto del elemento no pueden ser negativos.');
  }
  if (
    x < MARGEN ||
    x + width > ANCHO_HOJA - MARGEN ||
    y < MARGEN ||
    y + height >= Y_LIMITE_CREDITO ||
    y + height > ALTO_HOJA
  ) {
    throw new Error('El elemento se sale del área imprimible permitida.');
  }
}

function validarPictogramaId(pictogram: number): void {
  if (!Number.isInteger(pictogram) || !IDS_PICTOGRAMAS_PERMITIDOS.has(pictogram)) {
    throw new Error(`El pictograma ${pictogram} no pertenece a la lista permitida.`);
  }
}

function validarPuntos(points: readonly number[]): void {
  if (points.length < 4 || points.length % 2 !== 0) {
    throw new Error('El trazo debe contener un número par de coordenadas con al menos dos puntos.');
  }
  for (const coordenada of points) {
    if (!Number.isFinite(coordenada) || coordenada < 0 || coordenada > 1) {
      throw new Error('Cada coordenada del trazo debe estar entre 0 y 1.');
    }
  }
}

function redondear(valor: number): number {
  return Math.round(valor * 10000) / 10000;
}

function crearConstructorHoja(): ConstructorHoja {
  const elementos: ElementoPlantilla[] = [];
  let siguienteId = 1;
  let siguienteGrupo = 1;

  function asignarId(): number {
    const id = siguienteId;
    siguienteId += 1;
    return id;
  }

  return {
    nuevoGrupo(): number {
      const grupo = siguienteGrupo;
      siguienteGrupo += 1;
      return grupo;
    },

    agregarTexto(opciones: OpcionesTexto): void {
      if (typeof opciones.content !== 'string') {
        throw new Error('El contenido del texto es obligatorio.');
      }
      if (!Number.isFinite(opciones.fontSize) || opciones.fontSize <= 0) {
        throw new Error('El tamaño de letra debe ser un número positivo.');
      }
      validarCaja(opciones.x, opciones.y, opciones.width, opciones.height);
      const elemento: ElementoPlantilla = {
        id: asignarId(),
        type: 'text',
        content: opciones.content,
        x: opciones.x,
        y: opciones.y,
        width: opciones.width,
        height: opciones.height,
        fontSize: opciones.fontSize,
        color: COLOR_NEGRO,
        textAlign: opciones.textAlign ?? 'left',
        fontFamily: FUENTE,
        lineHeight: INTERLINEADO,
        z: opciones.z ?? 3
      };
      if (opciones.isBold) {
        elemento.isBold = true;
      }
      if (opciones.group !== undefined) {
        elemento.group = opciones.group;
      }
      elementos.push(elemento);
    },

    agregarForma(opciones: OpcionesForma): void {
      validarCaja(opciones.x, opciones.y, opciones.width, opciones.height);
      const elemento: ElementoPlantilla = {
        id: asignarId(),
        type: 'shape',
        shapeType: opciones.shapeType,
        x: opciones.x,
        y: opciones.y,
        width: opciones.width,
        height: opciones.height,
        stroke: opciones.stroke ?? COLOR_NEGRO,
        strokeWidth: opciones.strokeWidth ?? 2,
        fill: opciones.fill ?? 'transparent',
        z: opciones.z ?? 1
      };
      if (opciones.rotation !== undefined) {
        elemento.rotation = opciones.rotation;
      }
      if (opciones.group !== undefined) {
        elemento.group = opciones.group;
      }
      elementos.push(elemento);
    },

    agregarPictograma(opciones: OpcionesPictograma): void {
      validarPictogramaId(opciones.pictogram);
      if (!Number.isFinite(opciones.lado) || opciones.lado <= 0) {
        throw new Error('El lado del pictograma debe ser un número positivo.');
      }
      validarCaja(opciones.x, opciones.y, opciones.lado, opciones.lado);
      const elemento: ElementoPlantilla = {
        id: asignarId(),
        type: 'image',
        url: `https://static.arasaac.org/pictograms/${opciones.pictogram}/${opciones.pictogram}_500.png`,
        pictogram: opciones.pictogram,
        x: opciones.x,
        y: opciones.y,
        width: opciones.lado,
        height: opciones.lado,
        z: opciones.z ?? 2
      };
      if (opciones.group !== undefined) {
        elemento.group = opciones.group;
      }
      elementos.push(elemento);
    },

    agregarTrazo(opciones: OpcionesTrazo): void {
      validarCaja(opciones.x, opciones.y, opciones.width, opciones.height);
      validarPuntos(opciones.points);
      if (!opciones.stroke.trim()) {
        throw new Error('El color del trazo es obligatorio.');
      }
      if (!Number.isFinite(opciones.strokeWidth) || opciones.strokeWidth <= 0) {
        throw new Error('El grosor del trazo debe ser un número positivo.');
      }
      const elemento: ElementoPlantilla = {
        id: asignarId(),
        type: 'drawing',
        x: opciones.x,
        y: opciones.y,
        width: opciones.width,
        height: opciones.height,
        points: opciones.points.map(redondear),
        stroke: opciones.stroke,
        strokeWidth: opciones.strokeWidth,
        z: opciones.z ?? 2
      };
      if (opciones.group !== undefined) {
        elemento.group = opciones.group;
      }
      elementos.push(elemento);
    },

    obtenerElementos(): ElementoPlantilla[] {
      return elementos;
    }
  };
}

function agregarCabeceraHoja(
  hoja: ConstructorHoja,
  titulo: string,
  instruccion: string
): void {
  if (!titulo.trim() || !instruccion.trim()) {
    throw new Error('El título y la instrucción de la plantilla son obligatorios.');
  }
  const grupoEncabezado = hoja.nuevoGrupo();
  hoja.agregarTexto({
    content: 'Nombre:',
    x: 40,
    y: 40,
    width: 70,
    height: 22,
    fontSize: 14,
    isBold: true,
    z: 4,
    group: grupoEncabezado
  });
  hoja.agregarTexto({
    content: '_______________________',
    x: 115,
    y: 40,
    width: 200,
    height: 22,
    fontSize: 14,
    z: 4,
    group: grupoEncabezado
  });
  hoja.agregarTexto({
    content: 'Fecha:',
    x: 328,
    y: 40,
    width: 58,
    height: 22,
    fontSize: 14,
    isBold: true,
    z: 4,
    group: grupoEncabezado
  });
  hoja.agregarTexto({
    content: '___________',
    x: 390,
    y: 40,
    width: 100,
    height: 22,
    fontSize: 14,
    z: 4,
    group: grupoEncabezado
  });
  hoja.agregarTexto({
    content: 'Grado:',
    x: 502,
    y: 40,
    width: 58,
    height: 22,
    fontSize: 14,
    isBold: true,
    z: 4,
    group: grupoEncabezado
  });
  hoja.agregarTexto({
    content: '_________',
    x: 564,
    y: 40,
    width: 96,
    height: 22,
    fontSize: 14,
    z: 4,
    group: grupoEncabezado
  });

  hoja.agregarTexto({
    content: titulo,
    x: MARGEN,
    y: 75,
    width: ANCHO_UTIL,
    height: 40,
    fontSize: 28,
    isBold: true,
    textAlign: 'center',
    z: 4
  });

  hoja.agregarTexto({
    content: instruccion,
    x: MARGEN,
    y: 118,
    width: ANCHO_UTIL,
    height: 30,
    fontSize: 16,
    textAlign: 'center',
    z: 4
  });
}

function agregarPieFicha(hoja: ConstructorHoja): void {
  const grupoPie = hoja.nuevoGrupo();
  hoja.agregarTexto({
    content: '¡Gana tu ficha aquí!',
    x: 380,
    y: 935,
    width: 170,
    height: 22,
    fontSize: 14,
    isBold: true,
    textAlign: 'right',
    z: 4,
    group: grupoPie
  });
  hoja.agregarTexto({
    content: '___________',
    x: 555,
    y: 935,
    width: 105,
    height: 22,
    fontSize: 14,
    textAlign: 'left',
    z: 4,
    group: grupoPie
  });
}

function interpolarPolilinea(
  vertices: readonly PuntoRelativo[],
  muestrasPorTramo: number
): number[] {
  if (vertices.length < 2) {
    throw new Error('Una polilínea necesita al menos dos vértices.');
  }
  if (!Number.isInteger(muestrasPorTramo) || muestrasPorTramo < 1) {
    throw new Error('Las muestras por tramo deben ser un entero positivo.');
  }
  const resultado: number[] = [];
  for (let i = 0; i < vertices.length - 1; i++) {
    const inicio = vertices[i];
    const fin = vertices[i + 1];
    if (!inicio || !fin) {
      throw new Error('Vértice inválido en la polilínea.');
    }
    const pasoInicial = i === 0 ? 0 : 1;
    for (let paso = pasoInicial; paso <= muestrasPorTramo; paso++) {
      const proporcion = paso / muestrasPorTramo;
      resultado.push(inicio.x + (fin.x - inicio.x) * proporcion);
      resultado.push(inicio.y + (fin.y - inicio.y) * proporcion);
    }
  }
  return resultado;
}

function normalizarPuntos(puntosCrudos: readonly PuntoRelativo[]): number[] {
  if (puntosCrudos.length < 2) {
    throw new Error('Se requieren al menos dos puntos para normalizar un trazo.');
  }
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const punto of puntosCrudos) {
    if (punto.x < minX) minX = punto.x;
    if (punto.x > maxX) maxX = punto.x;
    if (punto.y < minY) minY = punto.y;
    if (punto.y > maxY) maxY = punto.y;
  }
  const rangoX = maxX - minX || 1;
  const rangoY = maxY - minY || 1;
  const resultado: number[] = [];
  for (const punto of puntosCrudos) {
    resultado.push(0.02 + ((punto.x - minX) / rangoX) * 0.96);
    resultado.push(0.08 + ((punto.y - minY) / rangoY) * 0.84);
  }
  return resultado;
}

function generarPuntosRecta(): number[] {
  return interpolarPolilinea(
    [
      { x: 0.02, y: 0.5 },
      { x: 0.98, y: 0.5 }
    ],
    24
  );
}

function generarPuntosEscalera(): number[] {
  return interpolarPolilinea(
    [
      { x: 0.02, y: 0.8 },
      { x: 0.14, y: 0.8 },
      { x: 0.18, y: 0.2 },
      { x: 0.34, y: 0.2 },
      { x: 0.38, y: 0.8 },
      { x: 0.54, y: 0.8 },
      { x: 0.58, y: 0.2 },
      { x: 0.74, y: 0.2 },
      { x: 0.78, y: 0.8 },
      { x: 0.98, y: 0.8 }
    ],
    6
  );
}

function generarPuntosZigzag(): number[] {
  const vertices: PuntoRelativo[] = [];
  const picos = 12;
  for (let i = 0; i <= picos; i++) {
    vertices.push({
      x: 0.02 + (0.96 * i) / picos,
      y: i % 2 === 0 ? 0.84 : 0.16
    });
  }
  return interpolarPolilinea(vertices, 5);
}

function generarPuntosOnda(ciclos: number, amplitud: number, muestras: number): number[] {
  if (!Number.isFinite(ciclos) || ciclos <= 0 || !Number.isFinite(amplitud) || amplitud <= 0 || amplitud > 0.48) {
    throw new Error('Los parámetros de la onda no son válidos.');
  }
  if (!Number.isInteger(muestras) || muestras < 8) {
    throw new Error('La onda necesita al menos ocho muestras.');
  }
  const resultado: number[] = [];
  for (let i = 0; i <= muestras; i++) {
    const avance = i / muestras;
    resultado.push(0.02 + 0.96 * avance);
    resultado.push(0.5 - amplitud * Math.sin(avance * ciclos * 2 * Math.PI));
  }
  return resultado;
}

function generarPuntosArcos(): number[] {
  const arcos = 5;
  const muestrasPorArco = 14;
  const resultado: number[] = [];
  for (let arco = 0; arco < arcos; arco++) {
    const inicio = arco === 0 ? 0 : 1;
    for (let paso = inicio; paso <= muestrasPorArco; paso++) {
      const fraccion = paso / muestrasPorArco;
      const x = 0.02 + ((arco + fraccion) / arcos) * 0.96;
      const y = 0.84 - 0.68 * Math.sin(fraccion * Math.PI);
      resultado.push(x, y);
    }
  }
  return resultado;
}

function generarPuntosBucles(): number[] {
  const ciclos = 4;
  const muestras = 160;
  const puntosCrudos: PuntoRelativo[] = [];
  for (let i = 0; i <= muestras; i++) {
    const angulo = (i / muestras) * ciclos * 2 * Math.PI;
    puntosCrudos.push({
      x: angulo + 2.8 * Math.sin(angulo),
      y: Math.cos(angulo)
    });
  }
  return normalizarPuntos(puntosCrudos);
}

function generarPuntosQuebradaCorte(): number[] {
  return interpolarPolilinea(
    [
      { x: 0.02, y: 0.5 },
      { x: 0.14, y: 0.14 },
      { x: 0.38, y: 0.86 },
      { x: 0.62, y: 0.14 },
      { x: 0.86, y: 0.86 },
      { x: 0.98, y: 0.5 }
    ],
    8
  );
}

function agregarTarjetaPrimeroDespues(
  hoja: ConstructorHoja,
  x: number,
  rotulo: string,
  pictogram: number,
  ejemplo: string
): void {
  const grupo = hoja.nuevoGrupo();
  const ancho = 270;
  hoja.agregarForma({
    shapeType: 'rounded',
    x,
    y: 185,
    width: ancho,
    height: 475,
    strokeWidth: 3,
    z: 1,
    group: grupo
  });
  hoja.agregarTexto({
    content: rotulo,
    x: x + 15,
    y: 205,
    width: 240,
    height: 40,
    fontSize: 26,
    isBold: true,
    textAlign: 'center',
    z: 3,
    group: grupo
  });
  hoja.agregarForma({
    shapeType: 'line',
    x: x + 15,
    y: 255,
    width: 240,
    height: 2,
    strokeWidth: 2,
    z: 2,
    group: grupo
  });
  hoja.agregarForma({
    shapeType: 'rectangle',
    x: x + 30,
    y: 280,
    width: 210,
    height: 210,
    strokeWidth: 2,
    z: 2,
    group: grupo
  });
  hoja.agregarPictograma({
    pictogram,
    x: x + 40,
    y: 290,
    lado: 190,
    z: 3,
    group: grupo
  });
  hoja.agregarTexto({
    content: ejemplo,
    x: x + 15,
    y: 510,
    width: 240,
    height: 30,
    fontSize: 20,
    isBold: true,
    textAlign: 'center',
    z: 3,
    group: grupo
  });
  hoja.agregarForma({
    shapeType: 'rectangle',
    x: x + 55,
    y: 582,
    width: 36,
    height: 36,
    strokeWidth: 2,
    z: 2,
    group: grupo
  });
  hoja.agregarTexto({
    content: 'Listo',
    x: x + 102,
    y: 586,
    width: 100,
    height: 28,
    fontSize: 18,
    isBold: true,
    z: 3,
    group: grupo
  });
  hoja.agregarTexto({
    content: 'Actividad:',
    x,
    y: 690,
    width: ancho,
    height: 28,
    fontSize: 18,
    isBold: true,
    z: 3,
    group: grupo
  });
  hoja.agregarForma({
    shapeType: 'line',
    x,
    y: 755,
    width: ancho,
    height: 2,
    strokeWidth: 2,
    z: 2,
    group: grupo
  });
  hoja.agregarForma({
    shapeType: 'line',
    x,
    y: 815,
    width: ancho,
    height: 2,
    strokeWidth: 2,
    z: 2,
    group: grupo
  });
  hoja.agregarForma({
    shapeType: 'line',
    x,
    y: 875,
    width: ancho,
    height: 2,
    strokeWidth: 2,
    z: 2,
    group: grupo
  });
}

function crearPrimeroDespues(): PlantillaBase {
  const hoja = crearConstructorHoja();
  agregarCabeceraHoja(
    hoja,
    'Primero / Después',
    'Mira qué haces primero y qué viene después.'
  );
  agregarTarjetaPrimeroDespues(hoja, 40, 'Primero', PICTOGRAMAS.escribir, 'Escribir');
  hoja.agregarForma({
    shapeType: 'arrow',
    x: 322,
    y: 402,
    width: 56,
    height: 36,
    strokeWidth: 4,
    z: 2
  });
  agregarTarjetaPrimeroDespues(hoja, 390, 'Después', PICTOGRAMAS.jugar, 'Jugar');
  return {
    name: 'Primero / Después',
    category: 'Autonomía',
    thumbnail_url: '/miniaturas/primero-despues.webp',
    description: 'Muestra qué actividad haces primero y cuál viene después para acompañar transiciones.',
    base_elements: hoja.obtenerElementos()
  };
}

function crearAgendaDia(): PlantillaBase {
  const hoja = crearConstructorHoja();
  agregarCabeceraHoja(
    hoja,
    'Agenda del Día',
    'Sigue el orden del día y marca cada actividad cuando termines.'
  );
  hoja.agregarTexto({
    content: 'N.°',
    x: 52,
    y: 162,
    width: 44,
    height: 26,
    fontSize: 16,
    isBold: true,
    textAlign: 'center',
    z: 3
  });
  hoja.agregarTexto({
    content: 'Actividad',
    x: 206,
    y: 162,
    width: 206,
    height: 26,
    fontSize: 16,
    isBold: true,
    z: 3
  });
  hoja.agregarTexto({
    content: 'Hora',
    x: 424,
    y: 162,
    width: 104,
    height: 26,
    fontSize: 16,
    isBold: true,
    textAlign: 'center',
    z: 3
  });
  hoja.agregarTexto({
    content: 'Hecho',
    x: 556,
    y: 162,
    width: 96,
    height: 26,
    fontSize: 16,
    isBold: true,
    textAlign: 'center',
    z: 3
  });

  const actividades = [
    { nombre: 'Leer', pictograma: PICTOGRAMAS.leer },
    { nombre: 'Matemáticas', pictograma: PICTOGRAMAS.matematicas },
    { nombre: 'Comer', pictograma: PICTOGRAMAS.comer },
    { nombre: 'Recreo', pictograma: PICTOGRAMAS.recreo },
    { nombre: 'Dibujar', pictograma: PICTOGRAMAS.dibujar },
    { nombre: 'Ir a casa', pictograma: PICTOGRAMAS.casa }
  ];

  for (let i = 0; i < actividades.length; i++) {
    const item = actividades[i];
    if (!item) {
      continue;
    }
    const y = 198 + i * 120;
    const grupo = hoja.nuevoGrupo();
    hoja.agregarForma({
      shapeType: 'rounded',
      x: 40,
      y,
      width: 620,
      height: 108,
      strokeWidth: 2,
      z: 1,
      group: grupo
    });
    hoja.agregarForma({
      shapeType: 'circle',
      x: 52,
      y: y + 32,
      width: 44,
      height: 44,
      strokeWidth: 2,
      z: 2,
      group: grupo
    });
    hoja.agregarTexto({
      content: String(i + 1),
      x: 52,
      y: y + 39,
      width: 44,
      height: 30,
      fontSize: 20,
      isBold: true,
      textAlign: 'center',
      z: 3,
      group: grupo
    });
    hoja.agregarPictograma({
      pictogram: item.pictograma,
      x: 108,
      y: y + 12,
      lado: 84,
      z: 2,
      group: grupo
    });
    hoja.agregarTexto({
      content: item.nombre,
      x: 206,
      y: y + 39,
      width: 206,
      height: 30,
      fontSize: 20,
      isBold: true,
      z: 3,
      group: grupo
    });
    hoja.agregarTexto({
      content: '________',
      x: 424,
      y: y + 40,
      width: 104,
      height: 28,
      fontSize: 18,
      textAlign: 'center',
      z: 3,
      group: grupo
    });
    hoja.agregarForma({
      shapeType: 'rectangle',
      x: 580,
      y: y + 14,
      width: 48,
      height: 48,
      strokeWidth: 2,
      z: 2,
      group: grupo
    });
    hoja.agregarTexto({
      content: 'Hecho',
      x: 560,
      y: y + 70,
      width: 88,
      height: 24,
      fontSize: 16,
      textAlign: 'center',
      z: 3,
      group: grupo
    });
  }

  return {
    name: 'Agenda del Día',
    category: 'Autonomía',
    thumbnail_url: '/miniaturas/agenda-dia.webp',
    description: 'Ordena las actividades del día con pictogramas y casillas para marcar lo que ya terminaste.',
    base_elements: hoja.obtenerElementos()
  };
}

function crearTableroComunicacion(): PlantillaBase {
  const hoja = crearConstructorHoja();
  agregarCabeceraHoja(
    hoja,
    'Tablero de Comunicación',
    'Señala el dibujo de lo que necesitas decir.'
  );

  const casillas = [
    { texto: 'Ayuda', pictograma: PICTOGRAMAS.ayuda },
    { texto: 'Baño', pictograma: PICTOGRAMAS.bano },
    { texto: 'Agua', pictograma: PICTOGRAMAS.agua },
    { texto: 'Descanso', pictograma: PICTOGRAMAS.descansar },
    { texto: 'Sí', pictograma: PICTOGRAMAS.si },
    { texto: 'No', pictograma: PICTOGRAMAS.no },
    { texto: 'Terminé', pictograma: PICTOGRAMAS.terminar },
    { texto: 'Espera', pictograma: PICTOGRAMAS.esperar },
    { texto: 'Mucho ruido', pictograma: PICTOGRAMAS.ruido },
    { texto: 'Me duele', pictograma: PICTOGRAMAS.meDuele },
    { texto: 'Quiero', pictograma: PICTOGRAMAS.quiero },
    { texto: 'Más', pictograma: PICTOGRAMAS.mas }
  ];

  const columnas = 3;
  const anchoCasilla = 196;
  const altoCasilla = 178;
  const separacion = 16;

  for (let i = 0; i < casillas.length; i++) {
    const casilla = casillas[i];
    if (!casilla) {
      continue;
    }
    const columna = i % columnas;
    const fila = Math.floor(i / columnas);
    const x = MARGEN + columna * (anchoCasilla + separacion);
    const y = 160 + fila * (altoCasilla + separacion);
    const grupo = hoja.nuevoGrupo();

    hoja.agregarForma({
      shapeType: 'rounded',
      x,
      y,
      width: anchoCasilla,
      height: altoCasilla,
      strokeWidth: 2,
      z: 1,
      group: grupo
    });
    hoja.agregarPictograma({
      pictogram: casilla.pictograma,
      x: x + 38,
      y: y + 12,
      lado: 120,
      z: 2,
      group: grupo
    });
    hoja.agregarTexto({
      content: casilla.texto,
      x: x + 8,
      y: y + 140,
      width: 180,
      height: 30,
      fontSize: 20,
      isBold: true,
      textAlign: 'center',
      z: 3,
      group: grupo
    });
  }

  return {
    name: 'Tablero de Comunicación',
    category: 'Comunicación',
    thumbnail_url: '/miniaturas/tablero-comunicacion.webp',
    description: 'Reúne doce pictogramas de necesidades básicas para señalar lo que quieres decir en clase.',
    base_elements: hoja.obtenerElementos()
  };
}

function agregarCasillaFrase(
  hoja: ConstructorHoja,
  x: number,
  y: number,
  pictogram: number | null,
  etiqueta: string | null
): void {
  const grupo = hoja.nuevoGrupo();
  hoja.agregarForma({
    shapeType: 'rounded',
    x,
    y,
    width: 180,
    height: 124,
    strokeWidth: 2,
    z: 1,
    group: grupo
  });
  if (pictogram !== null) {
    hoja.agregarPictograma({
      pictogram,
      x: x + 50,
      y: y + 8,
      lado: 80,
      z: 2,
      group: grupo
    });
  }
  if (etiqueta !== null) {
    hoja.agregarTexto({
      content: etiqueta,
      x: x + 8,
      y: y + 92,
      width: 164,
      height: 28,
      fontSize: 18,
      isBold: true,
      textAlign: 'center',
      z: 3,
      group: grupo
    });
  }
}

function crearArmoFrase(): PlantillaBase {
  const hoja = crearConstructorHoja();
  agregarCabeceraHoja(
    hoja,
    'Armo Mi Frase',
    'Completa cada tira con un dibujo y copia tu frase en la línea.'
  );

  hoja.agregarTexto({
    content: '1. Yo',
    x: 40,
    y: 158,
    width: 180,
    height: 28,
    fontSize: 18,
    isBold: true,
    textAlign: 'center',
    z: 3
  });
  hoja.agregarTexto({
    content: '2. Quiero',
    x: 260,
    y: 158,
    width: 180,
    height: 28,
    fontSize: 18,
    isBold: true,
    textAlign: 'center',
    z: 3
  });
  hoja.agregarTexto({
    content: '3. ¿Qué?',
    x: 480,
    y: 158,
    width: 180,
    height: 28,
    fontSize: 18,
    isBold: true,
    textAlign: 'center',
    z: 3
  });

  for (let tira = 0; tira < 4; tira++) {
    const y = 192 + tira * 182;
    const esModelo = tira === 0;

    agregarCasillaFrase(hoja, 40, y, PICTOGRAMAS.yo, 'Yo');
    hoja.agregarForma({
      shapeType: 'arrow',
      x: 227,
      y: y + 52,
      width: 26,
      height: 20,
      strokeWidth: 3,
      z: 2
    });
    agregarCasillaFrase(hoja, 260, y, PICTOGRAMAS.quiero, 'Quiero');
    hoja.agregarForma({
      shapeType: 'arrow',
      x: 447,
      y: y + 52,
      width: 26,
      height: 20,
      strokeWidth: 3,
      z: 2
    });
    agregarCasillaFrase(
      hoja,
      480,
      y,
      esModelo ? PICTOGRAMAS.agua : null,
      esModelo ? 'Agua' : null
    );

    const grupoRenglon = hoja.nuevoGrupo();
    hoja.agregarTexto({
      content: 'Frase:',
      x: 40,
      y: y + 138,
      width: 70,
      height: 26,
      fontSize: 16,
      isBold: true,
      z: 3,
      group: grupoRenglon
    });
    if (esModelo) {
      hoja.agregarTexto({
        content: 'Yo quiero agua.',
        x: 118,
        y: y + 136,
        width: 542,
        height: 28,
        fontSize: 18,
        z: 3,
        group: grupoRenglon
      });
    }
    hoja.agregarForma({
      shapeType: 'line',
      x: 118,
      y: y + 166,
      width: 542,
      height: 2,
      strokeWidth: 2,
      z: 2,
      group: grupoRenglon
    });
  }

  agregarPieFicha(hoja);

  return {
    name: 'Armo Mi Frase',
    category: 'Comunicación',
    thumbnail_url: '/miniaturas/armo-frase.webp',
    description: 'Organiza en tres pasos frases sencillas de petición con pictogramas y renglón de copia.',
    base_elements: hoja.obtenerElementos()
  };
}

function crearTableroFichas(): PlantillaBase {
  const hoja = crearConstructorHoja();
  agregarCabeceraHoja(
    hoja,
    'Tablero de Fichas',
    'Gana una ficha en cada paso hasta llegar a tu premio.'
  );

  const grupoMeta = hoja.nuevoGrupo();
  hoja.agregarForma({
    shapeType: 'rounded',
    x: 40,
    y: 165,
    width: 620,
    height: 80,
    strokeWidth: 2,
    z: 1,
    group: grupoMeta
  });
  hoja.agregarTexto({
    content: 'Mi meta es:',
    x: 60,
    y: 190,
    width: 134,
    height: 30,
    fontSize: 20,
    isBold: true,
    z: 3,
    group: grupoMeta
  });
  hoja.agregarTexto({
    content: '______________________________',
    x: 202,
    y: 190,
    width: 438,
    height: 30,
    fontSize: 20,
    z: 3,
    group: grupoMeta
  });

  const diametro = 104;
  const pasoX = 129;
  for (let i = 0; i < 10; i++) {
    const columna = i % 5;
    const fila = Math.floor(i / 5);
    const x = MARGEN + columna * pasoX;
    const y = 285 + fila * 140;
    const grupoCirculo = hoja.nuevoGrupo();
    hoja.agregarForma({
      shapeType: 'circle',
      x,
      y,
      width: diametro,
      height: diametro,
      strokeWidth: 3,
      z: 1,
      group: grupoCirculo
    });
    hoja.agregarTexto({
      content: String(i + 1),
      x,
      y: y + 34,
      width: diametro,
      height: 36,
      fontSize: 24,
      isBold: true,
      textAlign: 'center',
      z: 3,
      group: grupoCirculo
    });
  }

  const grupoPremio = hoja.nuevoGrupo();
  hoja.agregarForma({
    shapeType: 'rounded',
    x: 40,
    y: 575,
    width: 620,
    height: 340,
    strokeWidth: 3,
    z: 1,
    group: grupoPremio
  });
  hoja.agregarTexto({
    content: 'Mi premio',
    x: 60,
    y: 595,
    width: 580,
    height: 36,
    fontSize: 24,
    isBold: true,
    textAlign: 'center',
    z: 3,
    group: grupoPremio
  });
  hoja.agregarForma({
    shapeType: 'line',
    x: 80,
    y: 638,
    width: 540,
    height: 2,
    strokeWidth: 2,
    z: 2,
    group: grupoPremio
  });
  hoja.agregarPictograma({
    pictogram: PICTOGRAMAS.premio,
    x: 80,
    y: 665,
    lado: 160,
    z: 2,
    group: grupoPremio
  });
  hoja.agregarTexto({
    content: 'Premio',
    x: 80,
    y: 835,
    width: 160,
    height: 28,
    fontSize: 18,
    isBold: true,
    textAlign: 'center',
    z: 3,
    group: grupoPremio
  });
  hoja.agregarTexto({
    content: 'Cuando junte 10 fichas elijo:',
    x: 270,
    y: 680,
    width: 350,
    height: 28,
    fontSize: 18,
    isBold: true,
    z: 3,
    group: grupoPremio
  });
  hoja.agregarForma({
    shapeType: 'line',
    x: 270,
    y: 755,
    width: 350,
    height: 2,
    strokeWidth: 2,
    z: 2,
    group: grupoPremio
  });
  hoja.agregarForma({
    shapeType: 'line',
    x: 270,
    y: 815,
    width: 350,
    height: 2,
    strokeWidth: 2,
    z: 2,
    group: grupoPremio
  });

  return {
    name: 'Tablero de Fichas',
    category: 'Conducta',
    thumbnail_url: '/miniaturas/tablero-fichas.webp',
    description: 'Permite llevar la cuenta de diez fichas ganadas hacia una meta y su premio acordado.',
    base_elements: hoja.obtenerElementos()
  };
}

function crearTermometroEmociones(): PlantillaBase {
  const hoja = crearConstructorHoja();
  agregarCabeceraHoja(
    hoja,
    'Termómetro de Emociones',
    'Señala cómo te sientes ahora y elige qué puedes hacer.'
  );

  hoja.agregarTexto({
    content: 'Nivel',
    x: 47,
    y: 160,
    width: 66,
    height: 24,
    fontSize: 16,
    isBold: true,
    textAlign: 'center',
    z: 3
  });
  hoja.agregarTexto({
    content: 'Cómo me siento',
    x: 120,
    y: 160,
    width: 246,
    height: 24,
    fontSize: 16,
    isBold: true,
    z: 3
  });
  hoja.agregarTexto({
    content: 'Qué puedo hacer',
    x: 390,
    y: 160,
    width: 250,
    height: 24,
    fontSize: 16,
    isBold: true,
    z: 3
  });

  const niveles = [
    { numero: '5', palabra: 'Muy molesto', pictograma: PICTOGRAMAS.muyMolesto, relleno: '#FDE8E8' },
    { numero: '4', palabra: 'Molesto', pictograma: PICTOGRAMAS.molesto, relleno: '#FEF0E1' },
    { numero: '3', palabra: 'Nervioso', pictograma: PICTOGRAMAS.nervioso, relleno: '#FEFCE0' },
    { numero: '2', palabra: 'Tranquilo', pictograma: PICTOGRAMAS.tranquilo, relleno: '#E8F4FD' },
    { numero: '1', palabra: 'Contento', pictograma: PICTOGRAMAS.contento, relleno: '#E8F8EC' }
  ];

  for (let i = 0; i < niveles.length; i++) {
    const nivel = niveles[i];
    if (!nivel) {
      continue;
    }
    const y = 194 + i * 146;
    const grupo = hoja.nuevoGrupo();

    hoja.agregarForma({
      shapeType: 'rounded',
      x: 40,
      y,
      width: 620,
      height: 134,
      strokeWidth: 2,
      fill: nivel.relleno,
      z: 1,
      group: grupo
    });
    hoja.agregarForma({
      shapeType: 'circle',
      x: 54,
      y: y + 41,
      width: 52,
      height: 52,
      strokeWidth: 2,
      fill: '#FFFFFF',
      z: 2,
      group: grupo
    });
    hoja.agregarTexto({
      content: nivel.numero,
      x: 54,
      y: y + 49,
      width: 52,
      height: 36,
      fontSize: 24,
      isBold: true,
      textAlign: 'center',
      z: 3,
      group: grupo
    });
    hoja.agregarPictograma({
      pictogram: nivel.pictograma,
      x: 120,
      y: y + 20,
      lado: 94,
      z: 2,
      group: grupo
    });
    hoja.agregarTexto({
      content: nivel.palabra,
      x: 226,
      y: y + 52,
      width: 140,
      height: 30,
      fontSize: 20,
      isBold: true,
      z: 3,
      group: grupo
    });
    hoja.agregarForma({
      shapeType: 'rectangle',
      x: 374,
      y: y + 16,
      width: 2,
      height: 102,
      strokeWidth: 1,
      fill: COLOR_NEGRO,
      z: 2,
      group: grupo
    });
    hoja.agregarTexto({
      content: 'Puedo...',
      x: 390,
      y: y + 18,
      width: 250,
      height: 28,
      fontSize: 18,
      isBold: true,
      z: 3,
      group: grupo
    });
    hoja.agregarForma({
      shapeType: 'line',
      x: 390,
      y: y + 74,
      width: 250,
      height: 2,
      strokeWidth: 2,
      z: 2,
      group: grupo
    });
    hoja.agregarForma({
      shapeType: 'line',
      x: 390,
      y: y + 112,
      width: 250,
      height: 2,
      strokeWidth: 2,
      z: 2,
      group: grupo
    });
  }

  return {
    name: 'Termómetro de Emociones',
    category: 'Conducta',
    thumbnail_url: '/miniaturas/termometro-emociones.webp',
    description: 'Gradúa la intensidad de lo que sientes del uno al cinco y anota una acción para ayudarte.',
    base_elements: hoja.obtenerElementos()
  };
}

function crearCuatroPasos(): PlantillaBase {
  const hoja = crearConstructorHoja();
  agregarCabeceraHoja(
    hoja,
    'Mis 4 Pasos para Trabajar',
    'Sigue estos cuatro pasos y marca cada casilla al cumplirlo.'
  );

  const pasos = [
    {
      numero: '1',
      titulo: '1. Miro y leo',
      guia: 'Leo despacio qué debo hacer.',
      pictograma: PICTOGRAMAS.mirar
    },
    {
      numero: '2',
      titulo: '2. Pienso mi plan',
      guia: 'Elijo por dónde empezar.',
      pictograma: PICTOGRAMAS.pensar
    },
    {
      numero: '3',
      titulo: '3. Lo hago con calma',
      guia: 'Trabajo paso a paso sin prisa.',
      pictograma: PICTOGRAMAS.escribir
    },
    {
      numero: '4',
      titulo: '4. Reviso',
      guia: 'Compruebo si falta algo.',
      pictograma: PICTOGRAMAS.revisar
    }
  ];

  for (let i = 0; i < pasos.length; i++) {
    const paso = pasos[i];
    if (!paso) {
      continue;
    }
    const y = 168 + i * 198;
    const grupo = hoja.nuevoGrupo();

    hoja.agregarForma({
      shapeType: 'rounded',
      x: 40,
      y,
      width: 620,
      height: 152,
      strokeWidth: 2,
      z: 1,
      group: grupo
    });
    hoja.agregarForma({
      shapeType: 'circle',
      x: 58,
      y: y + 48,
      width: 56,
      height: 56,
      strokeWidth: 3,
      z: 2,
      group: grupo
    });
    hoja.agregarTexto({
      content: paso.numero,
      x: 58,
      y: y + 57,
      width: 56,
      height: 38,
      fontSize: 26,
      isBold: true,
      textAlign: 'center',
      z: 3,
      group: grupo
    });
    hoja.agregarPictograma({
      pictogram: paso.pictograma,
      x: 132,
      y: y + 22,
      lado: 108,
      z: 2,
      group: grupo
    });
    hoja.agregarTexto({
      content: paso.titulo,
      x: 260,
      y: y + 36,
      width: 280,
      height: 34,
      fontSize: 22,
      isBold: true,
      z: 3,
      group: grupo
    });
    hoja.agregarTexto({
      content: paso.guia,
      x: 260,
      y: y + 80,
      width: 280,
      height: 28,
      fontSize: 16,
      z: 3,
      group: grupo
    });
    hoja.agregarForma({
      shapeType: 'rectangle',
      x: 574,
      y: y + 34,
      width: 60,
      height: 60,
      strokeWidth: 3,
      z: 2,
      group: grupo
    });
    hoja.agregarTexto({
      content: 'Listo',
      x: 562,
      y: y + 102,
      width: 84,
      height: 26,
      fontSize: 16,
      textAlign: 'center',
      z: 3,
      group: grupo
    });

    if (i < pasos.length - 1) {
      hoja.agregarForma({
        shapeType: 'arrow',
        x: 336,
        y: y + 161,
        width: 28,
        height: 28,
        strokeWidth: 3,
        rotation: 90,
        z: 2
      });
    }
  }

  return {
    name: 'Mis 4 Pasos para Trabajar',
    category: 'Atención',
    thumbnail_url: '/miniaturas/cuatro-pasos.webp',
    description: 'Guía en cuatro pasos con pictogramas para mirar, planear, hacer la tarea y revisarla.',
    base_elements: hoja.obtenerElementos()
  };
}

function crearBuscaFigura(): PlantillaBase {
  const hoja = crearConstructorHoja();
  agregarCabeceraHoja(
    hoja,
    'Busca la Figura',
    'Busca todas las estrellas iguales al modelo y rodéalas.'
  );

  const grupoModelo = hoja.nuevoGrupo();
  hoja.agregarForma({
    shapeType: 'rounded',
    x: 160,
    y: 158,
    width: 380,
    height: 78,
    strokeWidth: 2,
    z: 1,
    group: grupoModelo
  });
  hoja.agregarTexto({
    content: 'Busca esta figura:',
    x: 184,
    y: 182,
    width: 230,
    height: 30,
    fontSize: 20,
    isBold: true,
    z: 3,
    group: grupoModelo
  });
  hoja.agregarForma({
    shapeType: 'star',
    x: 440,
    y: 171,
    width: 52,
    height: 52,
    strokeWidth: 2,
    z: 2,
    group: grupoModelo
  });

  const matrizFiguras: readonly (readonly TipoFormaPermitida[])[] = [
    ['circle', 'star', 'triangle', 'diamond', 'rectangle', 'heart'],
    ['diamond', 'rectangle', 'circle', 'star', 'heart', 'star'],
    ['star', 'heart', 'diamond', 'triangle', 'star', 'circle'],
    ['triangle', 'circle', 'star', 'rectangle', 'diamond', 'triangle'],
    ['heart', 'star', 'rectangle', 'circle', 'star', 'diamond'],
    ['star', 'diamond', 'triangle', 'star', 'circle', 'heart'],
    ['rectangle', 'triangle', 'star', 'heart', 'diamond', 'star']
  ];

  const ladoFigura = 56;
  for (let fila = 0; fila < matrizFiguras.length; fila++) {
    const filaFiguras = matrizFiguras[fila];
    if (!filaFiguras) {
      continue;
    }
    for (let columna = 0; columna < filaFiguras.length; columna++) {
      const forma = filaFiguras[columna];
      if (!forma) {
        continue;
      }
      hoja.agregarForma({
        shapeType: forma,
        x: 64 + columna * 104,
        y: 262 + fila * 84,
        width: ladoFigura,
        height: ladoFigura,
        strokeWidth: 2,
        z: 2
      });
    }
  }

  hoja.agregarTexto({
    content: 'Encontré ____ estrellas',
    x: 150,
    y: 864,
    width: 400,
    height: 30,
    fontSize: 20,
    isBold: true,
    textAlign: 'center',
    z: 3
  });

  agregarPieFicha(hoja);

  return {
    name: 'Busca la Figura',
    category: 'Atención',
    thumbnail_url: '/miniaturas/busca-figura.webp',
    description: 'Propone buscar y rodear estrellas dentro de una cuadrícula ordenada de figuras.',
    base_elements: hoja.obtenerElementos()
  };
}

function crearCajitasSonidos(): PlantillaBase {
  const hoja = crearConstructorHoja();
  agregarCabeceraHoja(
    hoja,
    'Cajitas de Sonidos',
    'Di cada palabra despacio, marca cada sonido y escríbela.'
  );

  hoja.agregarTexto({
    content: 'Dibujo',
    x: 44,
    y: 160,
    width: 94,
    height: 26,
    fontSize: 16,
    isBold: true,
    textAlign: 'center',
    z: 3
  });
  hoja.agregarTexto({
    content: 'Sonidos',
    x: 160,
    y: 160,
    width: 258,
    height: 26,
    fontSize: 16,
    isBold: true,
    z: 3
  });
  hoja.agregarTexto({
    content: 'Escribe la palabra',
    x: 450,
    y: 160,
    width: 210,
    height: 26,
    fontSize: 16,
    isBold: true,
    z: 3
  });

  const filas = [
    { pictograma: PICTOGRAMAS.sol, sonidos: 3 },
    { pictograma: PICTOGRAMAS.pan, sonidos: 3 },
    { pictograma: PICTOGRAMAS.gato, sonidos: 4 },
    { pictograma: PICTOGRAMAS.luna, sonidos: 4 },
    { pictograma: PICTOGRAMAS.mesa, sonidos: 4 },
    { pictograma: PICTOGRAMAS.casa, sonidos: 4 }
  ];

  for (let fila = 0; fila < filas.length; fila++) {
    const item = filas[fila];
    if (!item) {
      continue;
    }
    const y = 196 + fila * 120;
    const grupo = hoja.nuevoGrupo();

    hoja.agregarPictograma({
      pictogram: item.pictograma,
      x: 44,
      y: y + 4,
      lado: 94,
      z: 2,
      group: grupo
    });

    for (let casilla = 0; casilla < item.sonidos; casilla++) {
      hoja.agregarForma({
        shapeType: 'rectangle',
        x: 160 + casilla * 66,
        y: y + 21,
        width: 60,
        height: 60,
        strokeWidth: 2,
        z: 2,
        group: grupo
      });
    }

    hoja.agregarForma({
      shapeType: 'line',
      x: 450,
      y: y + 76,
      width: 210,
      height: 2,
      strokeWidth: 2,
      z: 2,
      group: grupo
    });
  }

  agregarPieFicha(hoja);

  return {
    name: 'Cajitas de Sonidos',
    category: 'Lectoescritura',
    thumbnail_url: '/miniaturas/cajitas-sonidos.webp',
    description: 'Separa cada sonido de una palabra en casillas para practicar conciencia fonológica.',
    base_elements: hoja.obtenerElementos()
  };
}

function crearMapaCuento(): PlantillaBase {
  const hoja = crearConstructorHoja();
  agregarCabeceraHoja(
    hoja,
    'Mapa del Cuento',
    'Completa cada cuadro con lo que pasa en el cuento.'
  );

  const grupoTitulo = hoja.nuevoGrupo();
  hoja.agregarForma({
    shapeType: 'rounded',
    x: 40,
    y: 162,
    width: 620,
    height: 64,
    strokeWidth: 2,
    z: 1,
    group: grupoTitulo
  });
  hoja.agregarTexto({
    content: 'Título del cuento:',
    x: 56,
    y: 180,
    width: 196,
    height: 28,
    fontSize: 18,
    isBold: true,
    z: 3,
    group: grupoTitulo
  });
  hoja.agregarForma({
    shapeType: 'line',
    x: 258,
    y: 205,
    width: 384,
    height: 2,
    strokeWidth: 2,
    z: 2,
    group: grupoTitulo
  });

  const cuadros = [
    { rotulo: 'Personajes', x: 40, y: 248 },
    { rotulo: 'Lugar', x: 360, y: 248 },
    { rotulo: 'Problema', x: 40, y: 590 },
    { rotulo: 'Solución', x: 360, y: 590 }
  ];

  for (const cuadro of cuadros) {
    const grupo = hoja.nuevoGrupo();
    hoja.agregarForma({
      shapeType: 'rounded',
      x: cuadro.x,
      y: cuadro.y,
      width: 300,
      height: 322,
      strokeWidth: 2,
      z: 1,
      group: grupo
    });
    hoja.agregarTexto({
      content: cuadro.rotulo,
      x: cuadro.x + 16,
      y: cuadro.y + 14,
      width: 268,
      height: 30,
      fontSize: 20,
      isBold: true,
      z: 3,
      group: grupo
    });
    hoja.agregarForma({
      shapeType: 'line',
      x: cuadro.x + 16,
      y: cuadro.y + 48,
      width: 268,
      height: 2,
      strokeWidth: 2,
      z: 2,
      group: grupo
    });
    for (let renglon = 0; renglon < 4; renglon++) {
      hoja.agregarForma({
        shapeType: 'line',
        x: cuadro.x + 16,
        y: cuadro.y + 104 + renglon * 56,
        width: 268,
        height: 2,
        strokeWidth: 1,
        z: 2,
        group: grupo
      });
    }
  }

  agregarPieFicha(hoja);

  return {
    name: 'Mapa del Cuento',
    category: 'Lectoescritura',
    thumbnail_url: '/miniaturas/mapa-cuento.webp',
    description: 'Organiza el título, los personajes, el lugar, el problema y la solución de un cuento.',
    base_elements: hoja.obtenerElementos()
  };
}

function agregarMarcoDiez(
  hoja: ConstructorHoja,
  xBase: number,
  yBase: number,
  puntos: number,
  numeroADibujar: number | null
): void {
  if (!Number.isInteger(puntos) || puntos < 0 || puntos > 10) {
    throw new Error('La cantidad de puntos del marco de diez debe estar entre 0 y 10.');
  }
  const grupo = hoja.nuevoGrupo();
  const ladoCasilla = 56;
  const paso = 58;

  for (let fila = 0; fila < 2; fila++) {
    for (let columna = 0; columna < 5; columna++) {
      const xCasilla = xBase + columna * paso;
      const yCasilla = yBase + fila * paso;
      hoja.agregarForma({
        shapeType: 'rectangle',
        x: xCasilla,
        y: yCasilla,
        width: ladoCasilla,
        height: ladoCasilla,
        strokeWidth: 2,
        z: 1,
        group: grupo
      });
      if (fila * 5 + columna < puntos) {
        hoja.agregarForma({
          shapeType: 'circle',
          x: xCasilla + 12,
          y: yCasilla + 12,
          width: 32,
          height: 32,
          strokeWidth: 1,
          fill: COLOR_NEGRO,
          z: 2,
          group: grupo
        });
      }
    }
  }

  hoja.agregarTexto({
    content: numeroADibujar === null ? '¿Cuántos hay?' : 'Dibuja puntos:',
    x: xBase + 16,
    y: yBase + 143,
    width: 156,
    height: 28,
    fontSize: 18,
    isBold: true,
    textAlign: 'right',
    z: 3,
    group: grupo
  });

  hoja.agregarForma({
    shapeType: 'rounded',
    x: xBase + 184,
    y: yBase + 130,
    width: 54,
    height: 54,
    strokeWidth: 2,
    z: 1,
    group: grupo
  });

  if (numeroADibujar !== null) {
    hoja.agregarTexto({
      content: String(numeroADibujar),
      x: xBase + 184,
      y: yBase + 139,
      width: 54,
      height: 36,
      fontSize: 24,
      isBold: true,
      textAlign: 'center',
      z: 3,
      group: grupo
    });
  }
}

function crearMarcoDiez(): PlantillaBase {
  const hoja = crearConstructorHoja();
  agregarCabeceraHoja(
    hoja,
    'Marco de Diez',
    'Cuenta los puntos y escribe el número, o dibuja los que faltan.'
  );

  const marcos = [
    { x: 40, y: 180, puntos: 4, objetivo: null },
    { x: 372, y: 180, puntos: 7, objetivo: null },
    { x: 40, y: 434, puntos: 9, objetivo: null },
    { x: 372, y: 434, puntos: 0, objetivo: 5 },
    { x: 40, y: 688, puntos: 0, objetivo: 8 },
    { x: 372, y: 688, puntos: 0, objetivo: 10 }
  ];

  for (const marco of marcos) {
    agregarMarcoDiez(hoja, marco.x, marco.y, marco.puntos, marco.objetivo);
  }

  agregarPieFicha(hoja);

  return {
    name: 'Marco de Diez',
    category: 'Matemáticas',
    thumbnail_url: '/miniaturas/marco-diez.webp',
    description: 'Usa cuadrículas de diez casillas para contar puntos y representar números hasta el diez.',
    base_elements: hoja.obtenerElementos()
  };
}

function agregarTablaValorPosicional(
  hoja: ConstructorHoja,
  xBase: number,
  yBase: number,
  numero: number
): void {
  if (!Number.isInteger(numero) || numero < 0 || numero > 999) {
    throw new Error('El número para descomponer debe ser un entero entre 0 y 999.');
  }
  const grupo = hoja.nuevoGrupo();
  hoja.agregarForma({
    shapeType: 'rounded',
    x: xBase + 64,
    y: yBase,
    width: 160,
    height: 46,
    strokeWidth: 2,
    z: 1,
    group: grupo
  });
  hoja.agregarTexto({
    content: String(numero),
    x: xBase + 64,
    y: yBase + 5,
    width: 160,
    height: 36,
    fontSize: 24,
    isBold: true,
    textAlign: 'center',
    z: 3,
    group: grupo
  });

  const columnas = ['C', 'D', 'U'];
  for (let i = 0; i < columnas.length; i++) {
    const letra = columnas[i];
    if (!letra) {
      continue;
    }
    const xCol = xBase + i * 97;
    hoja.agregarForma({
      shapeType: 'rectangle',
      x: xCol,
      y: yBase + 56,
      width: 94,
      height: 42,
      strokeWidth: 2,
      z: 1,
      group: grupo
    });
    hoja.agregarTexto({
      content: letra,
      x: xCol,
      y: yBase + 62,
      width: 94,
      height: 30,
      fontSize: 20,
      isBold: true,
      textAlign: 'center',
      z: 3,
      group: grupo
    });
    hoja.agregarForma({
      shapeType: 'rectangle',
      x: xCol,
      y: yBase + 101,
      width: 94,
      height: 94,
      strokeWidth: 2,
      z: 1,
      group: grupo
    });
  }
}

function crearValorPosicional(): PlantillaBase {
  const hoja = crearConstructorHoja();
  agregarCabeceraHoja(
    hoja,
    'Centenas, Decenas y Unidades',
    'Escribe cada cifra en C (centenas), D (decenas) y U (unidades).'
  );

  const tablas = [
    { x: 40, y: 175, numero: 47 },
    { x: 372, y: 175, numero: 82 },
    { x: 40, y: 425, numero: 136 },
    { x: 372, y: 425, numero: 205 },
    { x: 40, y: 675, numero: 350 },
    { x: 372, y: 675, numero: 418 }
  ];

  for (const tabla of tablas) {
    agregarTablaValorPosicional(hoja, tabla.x, tabla.y, tabla.numero);
  }

  agregarPieFicha(hoja);

  return {
    name: 'Centenas, Decenas y Unidades',
    category: 'Matemáticas',
    thumbnail_url: '/miniaturas/valor-posicional.webp',
    description: 'Separa números en columnas de centenas, decenas y unidades para practicar valor posicional.',
    base_elements: hoja.obtenerElementos()
  };
}

function crearSigueCamino(): PlantillaBase {
  const hoja = crearConstructorHoja();
  agregarCabeceraHoja(
    hoja,
    'Sigue el Camino',
    'Repasa cada camino con tu lápiz desde el punto hasta la estrella.'
  );

  const caminos = [
    generarPuntosRecta(),
    generarPuntosEscalera(),
    generarPuntosZigzag(),
    generarPuntosOnda(3, 0.36, 72),
    generarPuntosArcos(),
    generarPuntosBucles()
  ];

  for (let i = 0; i < caminos.length; i++) {
    const puntos = caminos[i];
    if (!puntos) {
      continue;
    }
    const y = 166 + i * 126;
    const grupo = hoja.nuevoGrupo();

    hoja.agregarForma({
      shapeType: 'circle',
      x: 48,
      y: y + 42,
      width: 20,
      height: 20,
      strokeWidth: 2,
      fill: COLOR_NEGRO,
      z: 2,
      group: grupo
    });
    hoja.agregarTrazo({
      x: 80,
      y: y + 10,
      width: 508,
      height: 84,
      points: puntos,
      stroke: COLOR_TRAZO_GUIA,
      strokeWidth: 10,
      z: 2,
      group: grupo
    });
    hoja.agregarForma({
      shapeType: 'star',
      x: 606,
      y: y + 34,
      width: 36,
      height: 36,
      strokeWidth: 2,
      z: 2,
      group: grupo
    });
  }

  agregarPieFicha(hoja);

  return {
    name: 'Sigue el Camino',
    category: 'Motricidad fina',
    thumbnail_url: '/miniaturas/sigue-camino.webp',
    description: 'Ejercita el control del lápiz repasando seis caminos rectos, quebrados y curvos.',
    base_elements: hoja.obtenerElementos()
  };
}

function crearRecortaLinea(): PlantillaBase {
  const hoja = crearConstructorHoja();
  agregarCabeceraHoja(
    hoja,
    'Recorta por la Línea',
    'Recorta por cada línea. Pide a un adulto que te acompañe.'
  );

  const franjas: readonly (
    | { tipo: 'recta'; ancho: number }
    | { tipo: 'curva'; puntos: number[] }
  )[] = [
    { tipo: 'recta', ancho: 270 },
    { tipo: 'recta', ancho: 520 },
    { tipo: 'curva', puntos: generarPuntosQuebradaCorte() },
    { tipo: 'curva', puntos: generarPuntosOnda(2, 0.24, 60) },
    { tipo: 'curva', puntos: generarPuntosOnda(3, 0.44, 72) }
  ];

  for (let i = 0; i < franjas.length; i++) {
    const franja = franjas[i];
    if (!franja) {
      continue;
    }
    const y = 176 + i * 148;
    const grupo = hoja.nuevoGrupo();

    hoja.agregarForma({
      shapeType: 'arrow',
      x: 44,
      y: y + 44,
      width: 34,
      height: 24,
      strokeWidth: 3,
      z: 2,
      group: grupo
    });

    if (franja.tipo === 'recta') {
      hoja.agregarForma({
        shapeType: 'dashed',
        x: 92,
        y: y + 54,
        width: franja.ancho,
        height: 4,
        stroke: COLOR_NEGRO,
        strokeWidth: 3,
        z: 2,
        group: grupo
      });
      hoja.agregarForma({
        shapeType: 'circle',
        x: 92 + franja.ancho + 12,
        y: y + 46,
        width: 20,
        height: 20,
        strokeWidth: 2,
        fill: COLOR_NEGRO,
        z: 2,
        group: grupo
      });
    } else {
      hoja.agregarTrazo({
        x: 92,
        y: y + 14,
        width: 520,
        height: 84,
        points: franja.puntos,
        stroke: COLOR_NEGRO,
        strokeWidth: 3,
        z: 2,
        group: grupo
      });
      hoja.agregarForma({
        shapeType: 'circle',
        x: 624,
        y: y + 46,
        width: 20,
        height: 20,
        strokeWidth: 2,
        fill: COLOR_NEGRO,
        z: 2,
        group: grupo
      });
    }
  }

  agregarPieFicha(hoja);

  return {
    name: 'Recorta por la Línea',
    category: 'Motricidad fina',
    thumbnail_url: '/miniaturas/recorta-linea.webp',
    description: 'Presenta cinco líneas de recorte progresivo para practicar el uso de la tijera.',
    base_elements: hoja.obtenerElementos()
  };
}

export const PLANTILLAS_NEE: PlantillaBase[] = [
  crearPrimeroDespues(),
  crearAgendaDia(),
  crearTableroComunicacion(),
  crearArmoFrase(),
  crearTableroFichas(),
  crearTermometroEmociones(),
  crearCuatroPasos(),
  crearBuscaFigura(),
  crearCajitasSonidos(),
  crearMapaCuento(),
  crearMarcoDiez(),
  crearValorPosicional(),
  crearSigueCamino(),
  crearRecortaLinea()
];
