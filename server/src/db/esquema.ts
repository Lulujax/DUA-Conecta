import type { ConexionSql } from './conexion';

export async function asegurarEsquema(sql: ConexionSql): Promise<void> {
  if (!sql) {
    throw new Error('La conexión a la base de datos es obligatoria.');
  }

  await sql`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `;

  await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS google_id TEXT UNIQUE`;
  await sql`ALTER TABLE users ALTER COLUMN password_hash DROP NOT NULL`;

  await sql`
    CREATE TABLE IF NOT EXISTS limites_peticiones (
      clave TEXT PRIMARY KEY,
      total INTEGER NOT NULL,
      reinicia_en TIMESTAMPTZ NOT NULL
    )
  `;
  await sql`DELETE FROM limites_peticiones WHERE reinicia_en < NOW()`;

  await sql`
    CREATE TABLE IF NOT EXISTS activities (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      elements JSONB NOT NULL DEFAULT '[]'::jsonb,
      preview_img TEXT,
      template_id TEXT,
      category TEXT,
      thumbnail_url TEXT,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS templates (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      category TEXT,
      thumbnail_url TEXT,
      base_elements JSONB NOT NULL DEFAULT '[]'::jsonb,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS projects (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      name TEXT,
      width INTEGER,
      height INTEGER,
      elements JSONB NOT NULL DEFAULT '[]'::jsonb,
      thumbnail_url TEXT,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS password_resets (
      id SERIAL PRIMARY KEY,
      email TEXT NOT NULL,
      token TEXT NOT NULL,
      expires_at TIMESTAMP NOT NULL,
      used BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS plantillas_favoritas (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      template_id INTEGER NOT NULL REFERENCES templates(id) ON DELETE CASCADE,
      created_at TIMESTAMP DEFAULT NOW(),
      PRIMARY KEY (user_id, template_id)
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS enlaces_compartidos (
      id SERIAL PRIMARY KEY,
      activity_id INTEGER UNIQUE NOT NULL REFERENCES activities(id) ON DELETE CASCADE,
      codigo_hash TEXT UNIQUE NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `;
}
