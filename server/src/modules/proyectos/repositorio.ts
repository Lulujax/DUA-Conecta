import type { JSONValue } from 'postgres';
import type { ConexionSql } from '../../db/conexion';

export interface Proyecto {
  id: number;
  user_id: number;
  name: string | null;
  width: number | null;
  height: number | null;
  elements: unknown[];
  thumbnail_url: string | null;
  created_at?: string | Date;
}

export interface ProyectoCreado {
  id: number;
  name: string | null;
}

export interface DatosCrearProyecto {
  usuarioId: number;
  nombre: string | null;
  ancho: number | null;
  alto: number | null;
  elementos: unknown[];
  urlMiniatura: string | null;
}

export interface RepositorioProyectos {
  crear(datos: DatosCrearProyecto): Promise<ProyectoCreado>;
  listarPorUsuario(usuarioId: number): Promise<Proyecto[]>;
}

export function crearRepositorioProyectos(sql: ConexionSql): RepositorioProyectos {
  if (!sql) {
    throw new Error('La conexión SQL es obligatoria para el repositorio de proyectos.');
  }

  return {
    async crear(datos) {
      const filas = await sql<ProyectoCreado[]>`
        INSERT INTO projects (user_id, name, width, height, elements, thumbnail_url)
        VALUES (
          ${datos.usuarioId},
          ${datos.nombre},
          ${datos.ancho},
          ${datos.alto},
          ${sql.json(datos.elementos as JSONValue)},
          ${datos.urlMiniatura}
        )
        RETURNING id, name
      `;
      const creado = filas[0];
      if (!creado) {
        throw new Error('No se recibió el proyecto creado desde la base de datos.');
      }
      return creado;
    },

    async listarPorUsuario(usuarioId) {
      const filas = await sql<Proyecto[]>`
        SELECT *
        FROM projects
        WHERE user_id = ${usuarioId}
        ORDER BY created_at DESC
      `;
      return [...filas];
    }
  };
}
