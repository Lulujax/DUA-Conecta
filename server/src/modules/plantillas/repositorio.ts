import type { JSONValue } from 'postgres';
import type { ConexionSql } from '../../db/conexion';
import type { PlantillaBase, ResultadoSiembra } from './siembra';

export interface Plantilla {
  id: number;
  name: string;
  description: string | null;
  category: string | null;
  thumbnail_url: string | null;
  base_elements: unknown[];
  created_at?: string | Date;
}

export type ResumenPlantilla = Omit<Plantilla, 'base_elements' | 'created_at'>;

export interface CriteriosPlantillas {
  busqueda: string;
  categoria: string;
  limite: number;
  salto: number;
  usuarioFavoritasId?: number;
}

export interface PaginaPlantillas {
  plantillas: ResumenPlantilla[];
  total: number;
}

export interface RepositorioPlantillas {
  listar(criterios: CriteriosPlantillas): Promise<PaginaPlantillas>;
  buscarPorId(id: number): Promise<Plantilla | null>;
  guardarPorNombre(plantilla: PlantillaBase): Promise<ResultadoSiembra>;
}

const LETRAS_CON_ACENTO = 'áàäâãéèëêíìïîóòöôõúùüûñç';
const LETRAS_SIN_ACENTO = 'aaaaaeeeeiiiiooooouuuunc';

export function quitarAcentos(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function escaparPatron(texto: string): string {
  return texto.replace(/[\\%_]/g, (caracter) => `\\${caracter}`);
}

export function crearRepositorioPlantillas(sql: ConexionSql): RepositorioPlantillas {
  if (!sql) {
    throw new Error('La conexión SQL es obligatoria para el repositorio de plantillas.');
  }

  const sinAcentos = (expresion: ReturnType<typeof sql>) =>
    sql`translate(lower(${expresion}), ${LETRAS_CON_ACENTO}, ${LETRAS_SIN_ACENTO})`;

  return {
    async listar({ busqueda, categoria, limite, salto, usuarioFavoritasId }) {
      const patron = `%${escaparPatron(quitarAcentos(busqueda))}%`;
      const filtroCategoria = categoria
        ? sql`AND ${sinAcentos(sql`category`)} = ${quitarAcentos(categoria)}`
        : sql``;
      const filtroBusqueda = busqueda
        ? sql`AND ${sinAcentos(sql`name || ' ' || COALESCE(description, '')`)} LIKE ${patron}`
        : sql``;
      const filtroFavoritas =
        usuarioFavoritasId !== undefined
          ? sql`AND EXISTS (
              SELECT 1
              FROM plantillas_favoritas pf
              WHERE pf.template_id = templates.id AND pf.user_id = ${usuarioFavoritasId}
            )`
          : sql``;
      const condicion = sql`WHERE TRUE ${filtroCategoria} ${filtroBusqueda} ${filtroFavoritas}`;

      const [filas, conteo] = await Promise.all([
        sql<ResumenPlantilla[]>`
          SELECT id, name, description, category, thumbnail_url
          FROM templates
          ${condicion}
          ORDER BY id ASC
          LIMIT ${limite} OFFSET ${salto}
        `,
        sql<{ total: number }[]>`
          SELECT COUNT(*)::int AS total
          FROM templates
          ${condicion}
        `
      ]);

      return { plantillas: [...filas], total: conteo[0]?.total ?? 0 };
    },

    async buscarPorId(id) {
      const filas = await sql<Plantilla[]>`
        SELECT *
        FROM templates
        WHERE id = ${id}
        LIMIT 1
      `;
      return filas[0] ?? null;
    },

    async guardarPorNombre(plantilla) {
      const contenido = sql.json(plantilla.base_elements as JSONValue);
      const actualizadas = await sql`
        UPDATE templates
        SET category = ${plantilla.category},
            thumbnail_url = ${plantilla.thumbnail_url},
            description = ${plantilla.description},
            base_elements = ${contenido}
        WHERE name = ${plantilla.name}
      `;
      if (actualizadas.count > 0) {
        return 'actualizada';
      }
      await sql`
        INSERT INTO templates (name, category, thumbnail_url, description, base_elements)
        VALUES (${plantilla.name}, ${plantilla.category}, ${plantilla.thumbnail_url},
                ${plantilla.description}, ${contenido})
      `;
      return 'creada';
    }
  };
}
