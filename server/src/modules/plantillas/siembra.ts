import type { Registro } from '../../shared/registro';
import type { RepositorioPlantillas } from './repositorio';

export type ElementoPlantilla = Record<string, string | number | boolean | number[]>;

export interface PlantillaBase {
  name: string;
  category: string;
  thumbnail_url: string;
  description: string;
  base_elements: ElementoPlantilla[];
}

export type ResultadoSiembra = 'creada' | 'actualizada';

function validarPlantillas(plantillas: PlantillaBase[]): void {
  if (!Array.isArray(plantillas) || plantillas.length === 0) {
    throw new Error('No hay plantillas para cargar.');
  }
  const nombres = new Set<string>();
  for (const { name, base_elements } of plantillas) {
    if (!name?.trim() || !Array.isArray(base_elements)) {
      throw new Error('Cada plantilla necesita un nombre y su contenido.');
    }
    if (nombres.has(name)) {
      throw new Error(`La plantilla "${name}" está repetida.`);
    }
    nombres.add(name);
  }
}

export async function sembrarPlantillas(
  repositorio: Pick<RepositorioPlantillas, 'guardarPorNombre'>,
  plantillas: PlantillaBase[],
  registro: Registro
): Promise<Record<ResultadoSiembra, number>> {
  validarPlantillas(plantillas);
  const conteo: Record<ResultadoSiembra, number> = { creada: 0, actualizada: 0 };

  for (const plantilla of plantillas) {
    const resultado = await repositorio.guardarPorNombre(plantilla);
    conteo[resultado] += 1;
    registro.info(`Plantilla ${resultado}`, { plantilla: plantilla.name });
  }

  if (conteo.creada + conteo.actualizada !== plantillas.length) {
    throw new Error('No se guardaron todas las plantillas.');
  }
  return conteo;
}
