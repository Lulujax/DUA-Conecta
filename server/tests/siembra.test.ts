import { describe, expect, test } from 'bun:test';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { PLANTILLAS_BASE } from '../datos/plantillas';
import { sembrarPlantillas, type PlantillaBase } from '../src/modules/plantillas/siembra';
import { crearRegistro } from '../src/shared/registro';
import { crearRepositorioPlantillasEnMemoria } from './ayudantes';

const registro = crearRegistro('silent');
const ANCHO_HOJA = 700;
const ALTO_HOJA = 990;
const CARPETA_IMAGENES = join(import.meta.dir, '../../client/static');

const nueva: PlantillaBase = {
  name: 'Suma',
  category: 'Matemáticas',
  thumbnail_url: '/suma.jpg',
  description: 'Nueva versión',
  base_elements: []
};

describe('Carga de plantillas', () => {
  test('caso feliz: actualiza la existente sin cambiar su id, crea la nueva y respeta las demás', async () => {
    const repositorio = crearRepositorioPlantillasEnMemoria([
      { ...nueva, id: 7, description: 'Vieja versión' },
      { ...nueva, id: 9, name: 'Hecha por un docente' }
    ]);
    const conteo = await sembrarPlantillas(repositorio, [nueva, { ...nueva, name: 'Resta' }], registro);

    expect(conteo).toEqual({ creada: 1, actualizada: 1 });
    expect((await repositorio.buscarPorId(7))?.description).toBe('Nueva versión');
    expect((await repositorio.buscarPorId(9))?.name).toBe('Hecha por un docente');
    expect((await repositorio.buscarPorId(10))?.name).toBe('Resta');
  });

  test('caso límite: cargar dos veces no duplica', async () => {
    const repositorio = crearRepositorioPlantillasEnMemoria();
    await sembrarPlantillas(repositorio, [nueva], registro);
    expect(await sembrarPlantillas(repositorio, [nueva], registro)).toEqual({ creada: 0, actualizada: 1 });
  });

  test('caso de error: rechaza listas vacías, nombres repetidos y nombres vacíos', async () => {
    const repositorio = crearRepositorioPlantillasEnMemoria();
    await expect(sembrarPlantillas(repositorio, [], registro)).rejects.toThrow('No hay plantillas');
    await expect(sembrarPlantillas(repositorio, [nueva, nueva], registro)).rejects.toThrow('repetida');
    await expect(sembrarPlantillas(repositorio, [{ ...nueva, name: ' ' }], registro)).rejects.toThrow('nombre');
  });

  test('todas las plantillas caben en la hoja, usan imágenes que existen y no repiten identificadores', () => {
    for (const plantilla of PLANTILLAS_BASE) {
      const ids = plantilla.base_elements.map(({ id }) => id);
      expect({ plantilla: plantilla.name, unicos: new Set(ids).size }).toEqual({
        plantilla: plantilla.name,
        unicos: ids.length
      });
      for (const { id, x, y, width, height, url } of plantilla.base_elements) {
        const cabe =
          Number(x) >= 0 &&
          Number(y) >= 0 &&
          Number(x) + Number(width) <= ANCHO_HOJA &&
          Number(y) + Number(height) <= ALTO_HOJA;
        const imagenExiste = typeof url !== 'string' || existsSync(join(CARPETA_IMAGENES, url));
        expect({ plantilla: plantilla.name, id, cabe, imagenExiste }).toEqual({
          plantilla: plantilla.name,
          id,
          cabe: true,
          imagenExiste: true
        });
      }
    }
  });
});
