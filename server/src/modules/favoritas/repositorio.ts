import type { ConexionSql } from '../../db/conexion';

export interface RepositorioFavoritas {
  listarIdsPorUsuario(usuarioId: number): Promise<number[]>;
  agregar(usuarioId: number, plantillaId: number): Promise<void>;
  quitar(usuarioId: number, plantillaId: number): Promise<void>;
}

export function crearRepositorioFavoritas(sql: ConexionSql): RepositorioFavoritas {
  if (!sql) {
    throw new Error('La conexión SQL es obligatoria para el repositorio de favoritas.');
  }

  return {
    async listarIdsPorUsuario(usuarioId) {
      const filas = await sql<{ template_id: number }[]>`
        SELECT template_id
        FROM plantillas_favoritas
        WHERE user_id = ${usuarioId}
        ORDER BY template_id ASC
      `;
      return filas.map((fila) => fila.template_id);
    },

    async agregar(usuarioId, plantillaId) {
      await sql`
        INSERT INTO plantillas_favoritas (user_id, template_id)
        VALUES (${usuarioId}, ${plantillaId})
        ON CONFLICT (user_id, template_id) DO NOTHING
      `;
    },

    async quitar(usuarioId, plantillaId) {
      await sql`
        DELETE FROM plantillas_favoritas
        WHERE user_id = ${usuarioId} AND template_id = ${plantillaId}
      `;
    }
  };
}
