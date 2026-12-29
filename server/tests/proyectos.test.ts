import { describe, expect, test } from 'bun:test';
import { firmarTokenPrueba, iniciarServidorPrueba } from './ayudantes';

describe('Módulo de proyectos', () => {
  test('caso feliz: guarda y lista proyectos del usuario autenticado', async () => {
    const servidor = await iniciarServidorPrueba();
    const token = firmarTokenPrueba({ id: 5 });

    try {
      const crear = await fetch(`${servidor.urlBase}/projects`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name: 'Proyecto DUA',
          width: 700,
          height: 990,
          elements: [{ type: 'rect' }],
          thumbnailUrl: '/thumb.png'
        })
      });
      expect(crear.status).toBe(200);
      expect(await crear.json()).toEqual({
        success: true,
        project: { id: 1, name: 'Proyecto DUA' }
      });

      const listar = await fetch(`${servidor.urlBase}/projects`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      expect(listar.status).toBe(200);
      const datos = (await listar.json()) as { projects: Array<{ id: number; name: string }> };
      expect(datos.projects.length).toBe(1);
      expect(datos.projects[0]?.name).toBe('Proyecto DUA');
    } finally {
      await servidor.cerrar();
    }
  });

  test('caso límite: campos opcionales ausentes se guardan como null', async () => {
    const servidor = await iniciarServidorPrueba();
    const token = firmarTokenPrueba({ id: 5 });

    try {
      const respuesta = await fetch(`${servidor.urlBase}/projects`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ elements: [] })
      });
      expect(respuesta.status).toBe(200);

      const guardado = servidor.proyectosRepo.proyectos[0];
      expect(guardado?.name).toBeNull();
      expect(guardado?.width).toBeNull();
      expect(guardado?.height).toBeNull();
      expect(guardado?.thumbnail_url).toBeNull();
    } finally {
      await servidor.cerrar();
    }
  });

  test('caso de error: elements no arreglo, cuerpo ausente, tipos inválidos y sin sesión', async () => {
    const servidor = await iniciarServidorPrueba();
    const token = firmarTokenPrueba({ id: 5 });

    try {
      const sinSesion = await fetch(`${servidor.urlBase}/projects`);
      expect(sinSesion.status).toBe(401);

      const sinCuerpo = await fetch(`${servidor.urlBase}/projects`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      expect(sinCuerpo.status).toBe(400);

      const elementsInvalido = await fetch(`${servidor.urlBase}/projects`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ name: 'Proyecto', elements: 'no-arreglo' })
      });
      expect(elementsInvalido.status).toBe(400);
      expect(await elementsInvalido.json()).toEqual({ error: 'Datos incompletos.' });

      const nombreInvalido = await fetch(`${servidor.urlBase}/projects`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ name: 123, elements: [] })
      });
      expect(nombreInvalido.status).toBe(400);

      servidor.proyectosRepo.fallarAlListar = true;
      const errorDb = await fetch(`${servidor.urlBase}/projects`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      expect(errorDb.status).toBe(500);
      expect(await errorDb.json()).toEqual({ error: 'Error al cargar proyectos.' });
    } finally {
      await servidor.cerrar();
    }
  });
});
