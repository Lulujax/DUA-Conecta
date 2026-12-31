import { describe, expect, it } from 'bun:test';
import type { IdentidadGoogle, VerificadorGoogle } from '../src/modules/cuentas/google';
import { iniciarServidorPrueba } from './ayudantes';

const identidades: Record<string, Partial<IdentidadGoogle>> = {
  nueva: { idGoogle: 'g-1', correo: 'Ana@Gmail.com', nombre: 'Ana' },
  gmail: { idGoogle: 'g-2', correo: 'luz@gmail.com' },
  ajena: { idGoogle: 'g-3', correo: 'eva@otro.cl' },
  colegio: { idGoogle: 'g-4', correo: 'eva@otro.cl', dominioColegio: 'otro.cl' },
  sinVerificar: { idGoogle: 'g-5', correo: 'sol@gmail.com', correoVerificado: false }
};

const verificarGoogle: VerificadorGoogle = async (credencial) => {
  const datos = identidades[credencial];
  if (!datos) {
    throw new Error('Credencial inválida');
  }
  return { correoVerificado: true, nombre: '', ...datos } as IdentidadGoogle;
};

async function enviar(urlBase: string, ruta: string, cuerpo: unknown) {
  const respuesta = await fetch(`${urlBase}${ruta}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(cuerpo)
  });
  return { estado: respuesta.status, datos: (await respuesta.json()) as any };
}

const usuarioConClave = (id: number, email: string) => ({
  id,
  name: 'Docente',
  email,
  password_hash: '$2b$10$abcdefghijklmnopqrstuuQ8Jc1p0yXh1xwF0rYwY8Q4x0y0y0y0y'
});

describe('entrar con Google', () => {
  it('crea la cuenta una sola vez y sin contraseña', async () => {
    const servidor = await iniciarServidorPrueba({ verificarGoogle });
    try {
      const primera = await enviar(servidor.urlBase, '/auth/google', { credential: 'nueva' });
      const segunda = await enviar(servidor.urlBase, '/auth/google', { credential: 'nueva' });
      expect(primera.estado).toBe(200);
      expect(primera.datos.user).toEqual({ id: 1, name: 'Ana', email: 'ana@gmail.com', hasPassword: false });
      expect(segunda.datos.user.id).toBe(1);
      expect(servidor.cuentasRepo.usuarios).toHaveLength(1);

      const conClave = await enviar(servidor.urlBase, '/auth/login', {
        email: 'ana@gmail.com',
        password: 'cualquiera123'
      });
      expect(conClave.estado).toBe(401);
    } finally {
      await servidor.cerrar();
    }
  });

  it('une la cuenta si Google administra el correo y anula la contraseña', async () => {
    const servidor = await iniciarServidorPrueba({
      verificarGoogle,
      usuarios: [usuarioConClave(7, 'luz@gmail.com'), usuarioConClave(8, 'eva@otro.cl')]
    });
    try {
      const gmail = await enviar(servidor.urlBase, '/auth/google', { credential: 'gmail' });
      expect(gmail.datos.user.id).toBe(7);
      expect(servidor.cuentasRepo.usuarios[0]?.password_hash).toBeNull();

      const ajena = await enviar(servidor.urlBase, '/auth/google', { credential: 'ajena' });
      expect(ajena.estado).toBe(409);
      expect(servidor.cuentasRepo.usuarios[1]?.password_hash).not.toBeNull();

      const colegio = await enviar(servidor.urlBase, '/auth/google', { credential: 'colegio' });
      expect(colegio.datos.user.id).toBe(8);
    } finally {
      await servidor.cerrar();
    }
  });

  it('rechaza credenciales falsas, correos sin confirmar y cuerpos vacíos', async () => {
    const servidor = await iniciarServidorPrueba({ verificarGoogle });
    try {
      expect((await enviar(servidor.urlBase, '/auth/google', { credential: 'falsa' })).estado).toBe(401);
      expect((await enviar(servidor.urlBase, '/auth/google', { credential: 'sinVerificar' })).estado).toBe(401);
      expect((await enviar(servidor.urlBase, '/auth/google', {})).estado).toBe(400);
      expect(servidor.cuentasRepo.usuarios).toHaveLength(0);
    } finally {
      await servidor.cerrar();
    }
  });

  it('avisa si Google no está configurado', async () => {
    const servidor = await iniciarServidorPrueba();
    try {
      expect((await enviar(servidor.urlBase, '/auth/google', { credential: 'nueva' })).estado).toBe(503);
    } finally {
      await servidor.cerrar();
    }
  });
});
