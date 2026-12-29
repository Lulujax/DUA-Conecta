import type { JSONValue } from 'postgres';
import type { ConexionSql } from '../../db/conexion';

export interface ActividadResumen {
  id: number;
  name: string;
  preview_img: string | null;
  template_id: string | null;
  category: string | null;
  thumbnail_url: string | null;
  created_at?: string | Date;
  updated_at?: string | Date;
}

export interface ActividadCompleta extends ActividadResumen {
  user_id: number;
  elements: unknown[];
}

export type ActividadCreada = ActividadResumen;

export interface DatosCrearActividad {
  usuarioId: number;
  nombre: string;
  elementos: unknown[];
  imagenVistaPrevia: string | null;
  plantillaId: string | null;
  categoria: string | null;
  urlMiniatura: string | null;
}

export interface DatosActualizarActividad {
  nombre: string;
  elementos: unknown[];
  imagenVistaPrevia: string | null;
}

export interface RepositorioActividades {
  crear(datos: DatosCrearActividad): Promise<ActividadCreada>;
  listarPorUsuario(usuarioId: number): Promise<ActividadResumen[]>;
  buscarPorIdYUsuario(id: number, usuarioId: number): Promise<ActividadCompleta | null>;
  actualizar(
    id: number,
    usuarioId: number,
    datos: DatosActualizarActividad
  ): Promise<boolean>;
  eliminar(id: number, usuarioId: number): Promise<boolean>;
}

export function crearRepositorioActividades(sql: ConexionSql): RepositorioActividades {
  if (!sql) {
    throw new Error('La conexión SQL es obligatoria para el repositorio de actividades.');
  }

  return {
    async crear(datos) {
      const filas = await sql<ActividadCreada[]>`
        INSERT INTO activities (
          user_id,
          name,
          elements,
          preview_img,
          template_id,
          category,
          thumbnail_url
        )
        VALUES (
          ${datos.usuarioId},
          ${datos.nombre},
          ${sql.json(datos.elementos as JSONValue)},
          ${datos.imagenVistaPrevia},
          ${datos.plantillaId},
          ${datos.categoria},
          ${datos.urlMiniatura}
        )
        RETURNING
          id,
          name,
          preview_img,
          template_id,
          category,
          thumbnail_url,
          created_at,
          updated_at
      `;
      const creada = filas[0];
      if (!creada) {
        throw new Error('No se recibió la actividad creada desde la base de datos.');
      }
      return creada;
    },

    async listarPorUsuario(usuarioId) {
      const filas = await sql<ActividadResumen[]>`
        SELECT
          id,
          name,
          preview_img,
          template_id,
          category,
          thumbnail_url,
          created_at,
          updated_at
        FROM activities
        WHERE user_id = ${usuarioId}
        ORDER BY updated_at DESC
      `;
      return [...filas];
    },

    async buscarPorIdYUsuario(id, usuarioId) {
      const filas = await sql<ActividadCompleta[]>`
        SELECT *
        FROM activities
        WHERE id = ${id} AND user_id = ${usuarioId}
        LIMIT 1
      `;
      return filas[0] ?? null;
    },

    async actualizar(id, usuarioId, datos) {
      const filas = await sql<{ id: number }[]>`
        UPDATE activities
        SET name = ${datos.nombre},
            elements = ${sql.json(datos.elementos as JSONValue)},
            preview_img = COALESCE(${datos.imagenVistaPrevia}, preview_img),
            updated_at = NOW()
        WHERE id = ${id} AND user_id = ${usuarioId}
        RETURNING id
      `;
      return filas.length > 0;
    },

    async eliminar(id, usuarioId) {
      const filas = await sql<{ id: number }[]>`
        DELETE FROM activities
        WHERE id = ${id} AND user_id = ${usuarioId}
        RETURNING id
      `;
      return filas.length > 0;
    }
  };
}
