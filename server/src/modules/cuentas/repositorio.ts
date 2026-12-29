import type { ConexionSql } from '../../db/conexion';

export interface UsuarioPublico {
  id: number;
  name: string;
  email: string;
}

export interface UsuarioConClave extends UsuarioPublico {
  password_hash: string;
}

export interface RecuperacionActiva {
  id: number;
}

export interface DatosNuevoUsuario {
  nombre: string;
  correo: string;
  hashContrasena: string;
}

export interface DatosNuevaRecuperacion {
  correo: string;
  token: string;
  expiraEn: Date;
}

export interface RepositorioCuentas {
  buscarUsuarioPorCorreo(correoNormalizado: string): Promise<UsuarioConClave | null>;
  buscarUsuarioPorId(id: number): Promise<UsuarioConClave | null>;
  crearUsuario(datos: DatosNuevoUsuario): Promise<UsuarioPublico>;
  actualizarContrasena(usuarioId: number, hashContrasena: string): Promise<void>;
  crearRecuperacion(datos: DatosNuevaRecuperacion): Promise<void>;
  buscarRecuperacionActiva(correoNormalizado: string, token: string): Promise<RecuperacionActiva | null>;
  marcarRecuperacionUsada(recuperacionId: number): Promise<void>;
}

export function crearRepositorioCuentas(sql: ConexionSql): RepositorioCuentas {
  if (!sql) {
    throw new Error('La conexión SQL es obligatoria para el repositorio de cuentas.');
  }

  return {
    async buscarUsuarioPorCorreo(correoNormalizado) {
      const filas = await sql<UsuarioConClave[]>`
        SELECT id, name, email, password_hash
        FROM users
        WHERE lower(email) = ${correoNormalizado}
        ORDER BY (email = ${correoNormalizado}) DESC, id ASC
        LIMIT 1
      `;
      return filas[0] ?? null;
    },

    async buscarUsuarioPorId(id) {
      const filas = await sql<UsuarioConClave[]>`
        SELECT id, name, email, password_hash
        FROM users
        WHERE id = ${id}
        LIMIT 1
      `;
      return filas[0] ?? null;
    },

    async crearUsuario(datos) {
      const filas = await sql<UsuarioPublico[]>`
        INSERT INTO users (name, email, password_hash)
        VALUES (${datos.nombre}, ${datos.correo}, ${datos.hashContrasena})
        RETURNING id, name, email
      `;
      const creado = filas[0];
      if (!creado) {
        throw new Error('No se recibió el usuario creado desde la base de datos.');
      }
      return creado;
    },

    async actualizarContrasena(usuarioId, hashContrasena) {
      await sql`
        UPDATE users
        SET password_hash = ${hashContrasena}
        WHERE id = ${usuarioId}
      `;
    },

    async crearRecuperacion(datos) {
      await sql`
        INSERT INTO password_resets (email, token, expires_at)
        VALUES (${datos.correo}, ${datos.token}, ${datos.expiraEn.toISOString()})
      `;
    },

    async buscarRecuperacionActiva(correoNormalizado, token) {
      const filas = await sql<RecuperacionActiva[]>`
        SELECT id
        FROM password_resets
        WHERE lower(email) = ${correoNormalizado}
          AND token = ${token}
          AND used = FALSE
          AND expires_at > NOW()
        ORDER BY created_at DESC
        LIMIT 1
      `;
      return filas[0] ?? null;
    },

    async marcarRecuperacionUsada(recuperacionId) {
      await sql`
        UPDATE password_resets
        SET used = TRUE
        WHERE id = ${recuperacionId}
      `;
    }
  };
}
