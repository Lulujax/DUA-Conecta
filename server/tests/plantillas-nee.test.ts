import { describe, expect, test } from 'bun:test';
import { PLANTILLAS_BASE } from '../datos/plantillas';
import { PLANTILLAS_NEE } from '../datos/plantillas-nee';
import {
  sembrarPlantillas,
  type ElementoPlantilla,
  type PlantillaBase
} from '../src/modules/plantillas/siembra';
import { crearRegistro } from '../src/shared/registro';
import { crearRepositorioPlantillasEnMemoria } from './ayudantes';

const ANCHO_HOJA = 700;
const ALTO_HOJA = 990;
const MARGEN = 40;
const Y_LIMITE_CREDITO = 962;

const IDS_PICTOGRAMAS_PERMITIDOS = new Set<number>([
  12252, 6929, 2248, 3299, 5584, 5526, 28429, 8109, 36165, 2367, 5441, 3220,
  10260, 27339, 2349, 2317, 6564, 8661, 2380, 6998, 2617, 2439, 3245, 37828,
  38930, 2374, 21820, 2798, 2494, 7114, 3241, 3129, 2933, 7141, 8088, 6517,
  26845
]);

const PLANTILLAS_CON_PIE_FICHA = new Set<string>([
  'Armo Mi Frase',
  'Busca la Figura',
  'Cajitas de Sonidos',
  'Mapa del Cuento',
  'Marco de Diez',
  'Centenas, Decenas y Unidades',
  'Sigue el Camino',
  'Recorta por la Línea'
]);

function buscarPlantilla(nombre: string): PlantillaBase {
  const encontrada = PLANTILLAS_NEE.find((plantilla) => plantilla.name === nombre);
  if (!encontrada) {
    throw new Error(`No se encontró la plantilla "${nombre}".`);
  }
  return encontrada;
}

function seEnciman(a: ElementoPlantilla, b: ElementoPlantilla): boolean {
  const ax = Number(a.x);
  const ay = Number(a.y);
  const aw = Number(a.width);
  const ah = Number(a.height);
  const bx = Number(b.x);
  const by = Number(b.y);
  const bw = Number(b.width);
  const bh = Number(b.height);
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

function verificarSinEncimar(elementos: readonly ElementoPlantilla[]): void {
  for (let i = 0; i < elementos.length; i++) {
    const primero = elementos[i];
    if (!primero) {
      continue;
    }
    for (let j = i + 1; j < elementos.length; j++) {
      const segundo = elementos[j];
      if (!segundo) {
        continue;
      }
      expect(seEnciman(primero, segundo)).toBe(false);
    }
  }
}

describe('Plantillas NEE', () => {
  test('son 14 plantillas con nombres únicos entre sí y frente a PLANTILLAS_BASE', () => {
    expect(PLANTILLAS_NEE).toHaveLength(14);
    const nombresNee = PLANTILLAS_NEE.map((plantilla) => plantilla.name);
    expect(new Set(nombresNee).size).toBe(14);

    const nombresBase = new Set(PLANTILLAS_BASE.map((plantilla) => plantilla.name));
    for (const plantilla of PLANTILLAS_NEE) {
      expect(nombresBase.has(plantilla.name)).toBe(false);
      expect(plantilla.category.trim().length).toBeGreaterThan(0);
      expect(plantilla.description.trim().length).toBeGreaterThan(0);
      expect(plantilla.thumbnail_url).toMatch(/^\/miniaturas\/[a-z0-9-]+\.webp$/);
    }
  });

  test('se siembran junto con PLANTILLAS_BASE sin duplicar', async () => {
    const repositorio = crearRepositorioPlantillasEnMemoria();
    const registro = crearRegistro('silent');
    const todas = [...PLANTILLAS_BASE, ...PLANTILLAS_NEE];

    const primeraCarga = await sembrarPlantillas(repositorio, todas, registro);
    expect(primeraCarga).toEqual({ creada: todas.length, actualizada: 0 });

    const segundaCarga = await sembrarPlantillas(repositorio, todas, registro);
    expect(segundaCarga).toEqual({ creada: 0, actualizada: todas.length });
  });

  test('tienen ids enteros únicos, z definido, caben dentro de márgenes y dejan libre y >= 962', () => {
    for (const plantilla of PLANTILLAS_NEE) {
      const ids = plantilla.base_elements.map((elemento) => elemento.id);
      expect(new Set(ids).size).toBe(ids.length);

      for (const elemento of plantilla.base_elements) {
        expect(typeof elemento.id === 'number' && Number.isInteger(elemento.id) && elemento.id > 0).toBe(true);
        expect(typeof elemento.z === 'number' && Number.isFinite(elemento.z)).toBe(true);

        const x = Number(elemento.x);
        const y = Number(elemento.y);
        const width = Number(elemento.width);
        const height = Number(elemento.height);

        expect(x).toBeGreaterThanOrEqual(MARGEN);
        expect(x + width).toBeLessThanOrEqual(ANCHO_HOJA - MARGEN);
        expect(y).toBeGreaterThanOrEqual(MARGEN);
        expect(y + height).toBeLessThan(Y_LIMITE_CREDITO);
        expect(y + height).toBeLessThanOrEqual(ALTO_HOJA);
      }
    }
  });

  test('incluyen el pie de ficha en y = 935 solo en las 8 hojas de ejercicio', () => {
    for (const plantilla of PLANTILLAS_NEE) {
      const pies = plantilla.base_elements.filter(
        (elemento) => elemento.type === 'text' && elemento.content === '¡Gana tu ficha aquí!'
      );
      if (PLANTILLAS_CON_PIE_FICHA.has(plantilla.name)) {
        expect(pies).toHaveLength(1);
        expect(pies[0]?.y).toBe(935);
      } else {
        expect(pies).toHaveLength(0);
      }
    }
  });

  test('todos los pictogramas son cuadrados y pertenecen a la lista permitida', () => {
    for (const plantilla of PLANTILLAS_NEE) {
      const imagenes = plantilla.base_elements.filter((elemento) => elemento.type === 'image');
      for (const imagen of imagenes) {
        const pictogramaId = Number(imagen.pictogram);
        expect(Number.isInteger(pictogramaId)).toBe(true);
        expect(IDS_PICTOGRAMAS_PERMITIDOS.has(pictogramaId)).toBe(true);
        expect(imagen.width).toBe(imagen.height);
        expect(imagen.url).toBe(
          `https://static.arasaac.org/pictograms/${pictogramaId}/${pictogramaId}_500.png`
        );
      }
    }
  });

  test('mantienen el encabezado Nombre vacío en y = 40', () => {
    for (const plantilla of PLANTILLAS_NEE) {
      const textosEncabezado = plantilla.base_elements.filter(
        (elemento) => elemento.type === 'text' && elemento.y === 40
      );
      const etiquetaNombre = textosEncabezado.find((elemento) => elemento.content === 'Nombre:');
      expect(etiquetaNombre).toBeDefined();

      const lineaNombre = textosEncabezado.find(
        (elemento) =>
          Number(elemento.x) > Number(etiquetaNombre?.x ?? 0) &&
          Number(elemento.x) < 200
      );
      expect(lineaNombre).toBeDefined();
      expect(String(lineaNombre?.content ?? '')).toMatch(/^_+$/);
    }
  });

  test('todos los textos usan Arial, interlineado 1.4, sin justificar y caben en su caja', () => {
    for (const plantilla of PLANTILLAS_NEE) {
      const textos = plantilla.base_elements.filter((elemento) => elemento.type === 'text');
      for (const elemento of textos) {
        const contenido = String(elemento.content ?? '');
        const tamano = Number(elemento.fontSize);
        const ancho = Number(elemento.width);
        const alto = Number(elemento.height);

        expect(elemento.fontFamily).toBe('Arial');
        expect(elemento.lineHeight).toBe(1.4);
        expect(elemento.textAlign).not.toBe('justify');
        expect(contenido).not.toMatch(/<\/?(i|em)\b/i);

        const anchoAproximado = contenido.length * tamano * 0.55;
        const lineas = Math.max(1, Math.ceil(anchoAproximado / ancho));
        const altoAproximado = lineas * tamano * 1.4;

        expect(anchoAproximado).toBeLessThanOrEqual(ancho);
        expect(altoAproximado).toBeLessThanOrEqual(alto);
      }
    }
  });

  test('Busca la Figura tiene modelo arriba y exactamente 12 estrellas en su cuadrícula 6x7 sin encimarse', () => {
    const plantilla = buscarPlantilla('Busca la Figura');
    const figurasCuadricula = plantilla.base_elements.filter(
      (elemento) =>
        elemento.type === 'shape' &&
        Number(elemento.y) >= 250 &&
        Number(elemento.y) < 850
    );

    expect(figurasCuadricula).toHaveLength(42);
    const estrellasCuadricula = figurasCuadricula.filter(
      (elemento) => elemento.shapeType === 'star'
    );
    expect(estrellasCuadricula).toHaveLength(12);
    verificarSinEncimar(figurasCuadricula);

    const estrellasModelo = plantilla.base_elements.filter(
      (elemento) =>
        elemento.type === 'shape' &&
        elemento.shapeType === 'star' &&
        Number(elemento.y) < 250
    );
    expect(estrellasModelo).toHaveLength(1);
  });

  test('Cajitas de Sonidos tiene filas con 3, 3, 4, 4, 4 y 4 casillas sin encimarse ni escribir respuestas', () => {
    const plantilla = buscarPlantilla('Cajitas de Sonidos');
    const pictogramas = plantilla.base_elements
      .filter((elemento) => elemento.type === 'image')
      .sort((a, b) => Number(a.y) - Number(b.y));

    expect(pictogramas).toHaveLength(6);

    const conteosPorFila: number[] = [];
    for (const pictograma of pictogramas) {
      const casillasFila = plantilla.base_elements.filter(
        (elemento) =>
          elemento.type === 'shape' &&
          elemento.shapeType === 'rectangle' &&
          elemento.group === pictograma.group
      );
      verificarSinEncimar(casillasFila);
      conteosPorFila.push(casillasFila.length);
    }

    expect(conteosPorFila).toEqual([3, 3, 4, 4, 4, 4]);

    const palabrasProhibidas = ['sol', 'pan', 'gato', 'luna', 'mesa', 'casa'];
    const textos = plantilla.base_elements
      .filter((elemento) => elemento.type === 'text')
      .map((elemento) => String(elemento.content ?? '').toLowerCase());
    for (const palabra of palabrasProhibidas) {
      expect(textos.some((texto) => texto === palabra)).toBe(false);
    }
  });

  test('Marco de Diez tiene 6 marcos de 5x2, puntos 4, 7 y 9 y objetivos 5, 8 y 10 sin encimarse', () => {
    const plantilla = buscarPlantilla('Marco de Diez');
    const casillas = plantilla.base_elements.filter(
      (elemento) => elemento.type === 'shape' && elemento.shapeType === 'rectangle'
    );
    expect(casillas).toHaveLength(60);
    verificarSinEncimar(casillas);

    const gruposMarcos = Array.from(
      new Set(casillas.map((casilla) => Number(casilla.group)))
    ).sort((a, b) => a - b);
    expect(gruposMarcos).toHaveLength(6);

    const puntosPorMarco = gruposMarcos.map(
      (grupo) =>
        plantilla.base_elements.filter(
          (elemento) =>
            elemento.type === 'shape' &&
            elemento.shapeType === 'circle' &&
            elemento.group === grupo
        ).length
    );
    expect(puntosPorMarco).toEqual([4, 7, 9, 0, 0, 0]);

    const numerosObjetivo = gruposMarcos
      .slice(3)
      .map((grupo) => {
        const textoNumero = plantilla.base_elements.find(
          (elemento) =>
            elemento.type === 'text' &&
            elemento.group === grupo &&
            /^\d+$/.test(String(elemento.content ?? ''))
        );
        return String(textoNumero?.content ?? '');
      });
    expect(numerosObjetivo).toEqual(['5', '8', '10']);
  });

  test('las casillas de las cuadrículas del tablero de comunicación y de valor posicional no se enciman', () => {
    const tablero = buscarPlantilla('Tablero de Comunicación');
    const tarjetas = tablero.base_elements.filter(
      (elemento) => elemento.type === 'shape' && elemento.shapeType === 'rounded'
    );
    expect(tarjetas).toHaveLength(12);
    verificarSinEncimar(tarjetas);

    const valorPosicional = buscarPlantilla('Centenas, Decenas y Unidades');
    const celdas = valorPosicional.base_elements.filter(
      (elemento) => elemento.type === 'shape' && elemento.shapeType === 'rectangle'
    );
    expect(celdas).toHaveLength(36);
    verificarSinEncimar(celdas);
  });

  test('Sigue el Camino y Recorta por la Línea usan trazos válidos y las indicaciones pedidas', () => {
    const sigue = buscarPlantilla('Sigue el Camino');
    const trazosSigue = sigue.base_elements.filter((elemento) => elemento.type === 'drawing');
    expect(trazosSigue).toHaveLength(6);
    for (const trazo of trazosSigue) {
      expect(trazo.stroke).toBe('#BBBBBB');
      expect(trazo.strokeWidth).toBe(10);
      const puntos = Array.isArray(trazo.points) ? trazo.points : [];
      expect(puntos.length).toBeGreaterThanOrEqual(40);
      expect(puntos.length % 2).toBe(0);
      for (const coordenada of puntos) {
        expect(coordenada).toBeGreaterThanOrEqual(0);
        expect(coordenada).toBeLessThanOrEqual(1);
      }
    }

    const recorta = buscarPlantilla('Recorta por la Línea');
    const rectasPunteadas = recorta.base_elements.filter(
      (elemento) => elemento.type === 'shape' && elemento.shapeType === 'dashed'
    );
    const curvas = recorta.base_elements.filter((elemento) => elemento.type === 'drawing');
    expect(rectasPunteadas).toHaveLength(2);
    expect(curvas).toHaveLength(3);
    for (const curva of curvas) {
      expect(curva.stroke).toBe('#000000');
      expect(curva.strokeWidth).toBe(3);
      const puntos = Array.isArray(curva.points) ? curva.points : [];
      expect(puntos.length).toBeGreaterThanOrEqual(40);
      expect(puntos.length % 2).toBe(0);
      for (const coordenada of puntos) {
        expect(coordenada).toBeGreaterThanOrEqual(0);
        expect(coordenada).toBeLessThanOrEqual(1);
      }
    }
    const textosRecorta = recorta.base_elements
      .filter((elemento) => elemento.type === 'text')
      .map((elemento) => String(elemento.content ?? ''));
    expect(
      textosRecorta.some((texto) => texto.includes('Pide a un adulto que te acompañe.'))
    ).toBe(true);
  });
});
