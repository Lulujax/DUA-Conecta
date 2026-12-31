import { describe, expect, test } from 'bun:test';
import { iniciarServidorPrueba } from './ayudantes';

describe('Salud, CORS y manejo de cuerpos HTTP', () => {
  test('GET /health responde 200 con el estado del servicio', async () => {
    const servidor = await iniciarServidorPrueba();
    try {
      const respuesta = await fetch(`${servidor.urlBase}/health`);
      expect(respuesta.status).toBe(200);
      expect(await respuesta.json()).toEqual({ ok: true, service: 'dua-conecta-api' });
    } finally {
      await servidor.cerrar();
    }
  });

  test('CORS permite orígenes autorizados y previews de Vercel', async () => {
    const servidor = await iniciarServidorPrueba();
    try {
      const origenPreview = 'https://dua-conecta-git-main.vercel.app';
      const respuesta = await fetch(`${servidor.urlBase}/health`, {
        headers: { Origin: origenPreview }
      });
      expect(respuesta.status).toBe(200);
      expect(respuesta.headers.get('access-control-allow-origin')).toBe(origenPreview);

      const respuestaExtra = await fetch(`${servidor.urlBase}/health`, {
        headers: { Origin: 'https://extra.ejemplo.cl' }
      });
      expect(respuestaExtra.status).toBe(200);
      expect(respuestaExtra.headers.get('access-control-allow-origin')).toBe(
        'https://extra.ejemplo.cl'
      );
    } finally {
      await servidor.cerrar();
    }
  });

  test('CORS responde 403 en JSON cuando el origen no está permitido', async () => {
    const servidor = await iniciarServidorPrueba();
    try {
      const respuesta = await fetch(`${servidor.urlBase}/health`, {
        headers: { Origin: 'https://origen-no-autorizado.example' }
      });
      expect(respuesta.status).toBe(403);
      const cuerpo = (await respuesta.json()) as { error?: string };
      expect(typeof cuerpo.error).toBe('string');
      expect(cuerpo.error?.length).toBeGreaterThan(0);
    } finally {
      await servidor.cerrar();
    }
  });

  test('JSON mal formado responde 400 con mensaje en español', async () => {
    const servidor = await iniciarServidorPrueba();
    try {
      const respuesta = await fetch(`${servidor.urlBase}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{"email": "roto"'
      });
      expect(respuesta.status).toBe(400);
      const cuerpo = (await respuesta.json()) as { error?: string };
      expect(cuerpo.error).toBe('El cuerpo JSON de la petición está mal formado.');
    } finally {
      await servidor.cerrar();
    }
  });

  test('cuerpo que supera 4 MB responde 413 con mensaje en español', async () => {
    const servidor = await iniciarServidorPrueba();
    try {
      const relleno = 'x'.repeat(10 * 1024 * 1024 + 1024);
      const respuesta = await fetch(`${servidor.urlBase}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'a@b.cl', password: relleno })
      });
      expect(respuesta.status).toBe(413);
      const cuerpo = (await respuesta.json()) as { error?: string };
      expect(cuerpo.error).toBe('Lo que envías pesa demasiado. Si la hoja tiene fotos, quita o cambia alguna.');
    } finally {
      await servidor.cerrar();
    }
  });

  test('petición sin req.body responde 400 y nunca 500', async () => {
    const servidor = await iniciarServidorPrueba();
    try {
      const respuesta = await fetch(`${servidor.urlBase}/auth/login`, {
        method: 'POST'
      });
      expect(respuesta.status).toBe(400);
      const cuerpo = (await respuesta.json()) as { error?: string };
      expect(cuerpo.error).toBe('Faltan credenciales');
    } finally {
      await servidor.cerrar();
    }
  });
});
