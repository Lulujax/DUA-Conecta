import type { ConexionSql } from '../../db/conexion';

export interface ActividadCompartidaPublica {
  name: string;
  elements: unknown[];
}

export interface ActividadCompartidaParaCopia extends ActividadCompartidaPublica {
  preview_img: string | null;
  template_id: string | null;
  category: string | null;
  thumbnail_url: string | null;
}

export interface RepositorioCompartidas {
  guardarEnlace(actividadId: number, codigoHash: string): Promise<void>;
  eliminarPorActividad(actividadId: number): Promise<void>;
  tieneEnlace(actividadId: number): Promise<boolean>;
  buscarPublicaPorHash(codigoHash: string): Promise<ActividadCompartidaPublica | null>;
  buscarParaCopiaPorHash(codigoHash: string): Promise<ActividadCompartidaParaCopia | null>;
}

export function crearRepositorioCompartidas(sql: ConexionSql): RepositorioCompartidas {
  if (!sql) {
    throw new Error('La conexión SQL es obligatoria para el repositorio de compartidas.');
  }

  return {
    async guardarEnlace(actividadId, codigoHash) {
      await sql`
        INSERT INTO enlaces_compartidos (activity_id, codigo_hash)
        VALUES (${actividadId}, ${codigoHash})
        ON CONFLICT (activity_id)
        DO UPDATE SET
          codigo_hash = EXCLUDED.codigo_hash,
          created_at = NOW()
      `;
    },

    async eliminarPorActividad(actividadId) {
      await sql`
        DELETE FROM enlaces_compartidos
        WHERE activity_id = ${actividadId}
      `;
    },

    async tieneEnlace(actividadId) {
      const filas = await sql<{ existe: number }[]>`
        SELECT 1 AS existe
        FROM enlaces_compartidos
        WHERE activity_id = ${actividadId}
        LIMIT 1
      `;
      return filas.length > 0;
    },

    async buscarPublicaPorHash(codigoHash) {
      const filas = await sql<ActividadCompartidaPublica[]>`
        SELECT a.name, a.elements
        FROM enlaces_compartidos ec
        INNER JOIN activities a ON a.id = ec.activity_id
        WHERE ec.codigo_hash = ${codigoHash}
        LIMIT 1
      `;
      return filas[0] ?? null;
    },

    async buscarParaCopiaPorHash(codigoHash) {
      const filas = await sql<ActividadCompartidaParaCopia[]>`
        SELECT
          a.name,
          a.elements,
          a.preview_img,
          a.template_id,
          a.category,
          a.thumbnail_url
        FROM enlaces_compartidos ec
        INNER JOIN activities a ON a.id = ec.activity_id
        WHERE ec.codigo_hash = ${codigoHash}
        LIMIT 1
      `;
      return filas[0] ?? null;
    }
  };
}
