import bcrypt from 'bcryptjs';
import { describe, expect, test } from 'bun:test';
import { firmarTokenPrueba, iniciarServidorPrueba } from './ayudantes';

async function hashDe(texto: string): Promise<string> {
  return bcrypt.hash(texto, 4);
}

describe('Módulo de cuentas', () => {
  test('caso feliz: registro normaliza correo, permite entrar, ver perfil y cerrar sesión', async () => {
    const servidor = await iniciarServidorPrueba();
    try {
      const registro = await fetch(`${servidor.urlBase}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Ana Docente',
          email: '  Ana@Escuela.CL  ',
          password: 'password123'
        })
      });
      expect(registro.status).toBe(201);
      const datosRegistro = (await registro.json()) as {
        success: boolean;
        user: { id: number; name: string; email: string };
        token: string;
      };
      expect(datosRegistro.success).toBe(true);
      expect(datosRegistro.user.email).toBe('ana@escuela.cl');
      expect(datosRegistro.token.length).toBeGreaterThan(10);

      const entrada = await fetch(`${servidor.urlBase}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: ' ANA@ESCUELA.CL ',
          password: 'password123'
        })
      });
      expect(entrada.status).toBe(200);
      const datosEntrada = (await entrada.json()) as { token: string; user: { id: number } };
      expect(datosEntrada.user.id).toBe(datosRegistro.user.id);

      const perfil = await fetch(`${servidor.urlBase}/auth/me`, {
        headers: { Authorization: `Bearer ${datosEntrada.token}` }
      });
      expect(perfil.status).toBe(200);
      expect(await perfil.json()).toEqual({ user: datosRegistro.user });

      const salida = await fetch(`${servidor.urlBase}/auth/logout`, { method: 'POST' });
      expect(salida.status).toBe(200);
      expect(await salida.json()).toEqual({ success: true });
    } finally {
      await servidor.cerrar();
    }
  });

  test('caso límite: cuentas antiguas con mayúsculas entran y desempata exacto luego menor id', async () => {
    const claveUno = await hashDe('clave-uno-123');
    const claveDos = await hashDe('clave-dos-123');
    const claveTres = await hashDe('clave-tres-123');

    const servidor = await iniciarServidorPrueba({
      usuarios: [
        { id: 1, name: 'Vieja Mayus', email: 'Profe@Escuela.CL', password_hash: claveUno },
        { id: 2, name: 'Exacta Minus', email: 'profe@escuela.cl', password_hash: claveDos },
        { id: 5, name: 'Dup Mayor', email: 'Dup@Escuela.CL', password_hash: claveUno },
        { id: 3, name: 'Dup Menor', email: 'DUP@ESCUELA.CL', password_hash: claveTres }
      ]
    });

    try {
      const ganaExacta = await fetch(`${servidor.urlBase}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'PROFE@ESCUELA.CL', password: 'clave-dos-123' })
      });
      expect(ganaExacta.status).toBe(200);
      const datosExacta = (await ganaExacta.json()) as { user: { id: number } };
      expect(datosExacta.user.id).toBe(2);

      const ganaMenorId = await fetch(`${servidor.urlBase}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'dup@escuela.cl', password: 'clave-tres-123' })
      });
      expect(ganaMenorId.status).toBe(200);
      const datosMenor = (await ganaMenorId.json()) as { user: { id: number } };
      expect(datosMenor.user.id).toBe(3);
    } finally {
      await servidor.cerrar();
    }
  });

  test('recuperación y confirmación normalizan correo y exigen contraseña válida', async () => {
    const hash = await hashDe('clave-actual-123');
    const servidor = await iniciarServidorPrueba({
      usuarios: [{ id: 1, name: 'Docente', email: 'Docente@Colegio.CL', password_hash: hash }]
    });

    try {
      const solicitud = await fetch(`${servidor.urlBase}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: '  DOCENTE@COLEGIO.CL  ' })
      });
      expect(solicitud.status).toBe(200);
      expect(servidor.correo.enviados.length).toBe(1);

      const enviado = servidor.correo.enviados[0];
      expect(enviado?.destinatario).toBe('docente@colegio.cl');
      const urlEnlace = new URL(enviado?.enlace ?? '');
      const codigo = urlEnlace.searchParams.get('token');
      expect(codigo).toBeTruthy();

      const corta = await fetch(`${servidor.urlBase}/auth/reset-password-confirm`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'DOCENTE@COLEGIO.CL',
          code: codigo,
          newPassword: '1234567'
        })
      });
      expect(corta.status).toBe(400);
      expect(await corta.json()).toEqual({
        error: 'La contraseña debe tener al menos 8 caracteres.'
      });

      const muyLarga = await fetch(`${servidor.urlBase}/auth/reset-password-confirm`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'DOCENTE@COLEGIO.CL',
          code: codigo,
          newPassword: 'a'.repeat(73)
        })
      });
      expect(muyLarga.status).toBe(400);
      expect(await muyLarga.json()).toEqual({
        error: 'La contraseña debe tener al menos 8 caracteres.'
      });

      const confirmacion = await fetch(`${servidor.urlBase}/auth/reset-password-confirm`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: '  Docente@Colegio.cl ',
          code: codigo,
          newPassword: 'nueva-clave-segura'
        })
      });
      expect(confirmacion.status).toBe(200);
      expect(await confirmacion.json()).toEqual({ success: true });

      const loginNuevo = await fetch(`${servidor.urlBase}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'docente@colegio.cl',
          password: 'nueva-clave-segura'
        })
      });
      expect(loginNuevo.status).toBe(200);
    } finally {
      await servidor.cerrar();
    }
  });

  test('change-password exige contraseña válida y conserva códigos incorrecta y misma', async () => {
    const hash = await hashDe('clave-inicial-123');
    const servidor = await iniciarServidorPrueba({
      usuarios: [{ id: 1, name: 'Ana', email: 'ana@colegio.cl', password_hash: hash }]
    });
    const token = firmarTokenPrueba({ id: 1, email: 'ana@colegio.cl', name: 'Ana' });

    try {
      const corta = await fetch(`${servidor.urlBase}/auth/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          currentPassword: 'clave-inicial-123',
          newPassword: 'corta'
        })
      });
      expect(corta.status).toBe(400);
      expect(await corta.json()).toEqual({
        error: 'La contraseña debe tener al menos 8 caracteres.'
      });

      const incorrecta = await fetch(`${servidor.urlBase}/auth/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          currentPassword: 'equivocada-123',
          newPassword: 'nueva-clave-123'
        })
      });
      expect(incorrecta.status).toBe(400);
      expect(await incorrecta.json()).toEqual({
        error: 'La contraseña actual es incorrecta.',
        code: 'incorrecta'
      });

      const misma = await fetch(`${servidor.urlBase}/auth/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          currentPassword: 'clave-inicial-123',
          newPassword: 'clave-inicial-123'
        })
      });
      expect(misma.status).toBe(400);
      expect(await misma.json()).toEqual({
        error: 'La nueva contraseña no puede ser igual a la anterior.',
        code: 'misma'
      });

      const exito = await fetch(`${servidor.urlBase}/auth/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          currentPassword: 'clave-inicial-123',
          newPassword: 'clave-cambiada-999'
        })
      });
      expect(exito.status).toBe(200);
      expect(await exito.json()).toEqual({ success: true });
    } finally {
      await servidor.cerrar();
    }
  });

  test('casos de error: duplicado, tipos inválidos, sin token y SMTP sin configurar', async () => {
    const hash = await hashDe('password123');
    const servidor = await iniciarServidorPrueba({
      usuarios: [{ id: 1, name: 'Ana', email: 'ana@colegio.cl', password_hash: hash }],
      correoConfigurado: false
    });

    try {
      const duplicado = await fetch(`${servidor.urlBase}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Otra Ana',
          email: 'ANA@COLEGIO.CL',
          password: 'password123'
        })
      });
      expect(duplicado.status).toBe(409);

      const tipoInvalido = await fetch(`${servidor.urlBase}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 12345, password: 'password123' })
      });
      expect(tipoInvalido.status).toBe(400);

      const sinToken = await fetch(`${servidor.urlBase}/auth/me`);
      expect(sinToken.status).toBe(401);

      const sinSmtp = await fetch(`${servidor.urlBase}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'ana@colegio.cl' })
      });
      expect(sinSmtp.status).toBe(500);
      expect(await sinSmtp.json()).toEqual({ error: 'Servidor de correo no configurado.' });
    } finally {
      await servidor.cerrar();
    }
  });
});
