import { describe, expect, test } from 'bun:test';
import { firmarTokenPrueba, iniciarServidorPrueba } from './ayudantes';

describe('Módulo de plantillas favoritas', () => {
  const plantillasBase = [
    {
      id: 1,
      name: 'Lectura inicial',
      description: 'Desc 1',
      category: 'Lenguaje',
      thumbnail_url: '/1.png',
      base_elements: []
    },
    {
      id: 2,
      name: 'Suma divertida',
      description: 'Desc 2',
      category: 'Matemática',
      thumbnail_url: '/2.png',
      base_elements: []
    },
    {
      id: 3,
      name: 'Lectura avanzada',
      description: 'Desc 3',
      category: 'Lenguaje',
      thumbnail_url: '/3.png',
      base_elements: []
    },
    {
      id: 4,
      name: 'Lectura creativa',
      description: 'Desc 4',
      category: 'Lenguaje',
      thumbnail_url: '/4.png',
      base_elements: []
    }
  ];

  test('caso feliz: marca, lista, quita favoritas y filtra /templates?favoritas=1 junto a búsqueda, categoría y paginación', async () => {
    const servidor = await iniciarServidorPrueba({ plantillas: plantillasBase });
    const token = firmarTokenPrueba({ id: 10 });

    try {
      const inicial = await fetch(`${servidor.urlBase}/api/favoritas`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      expect(inicial.status).toBe(200);
      expect(await inicial.json()).toEqual({ ids: [] });

      for (const id of [1, 2, 3, 4]) {
        const guardar = await fetch(`${servidor.urlBase}/api/favoritas/${id}`, {
          method: 'PUT',
          headers: { Authorization: `Bearer ${token}` }
        });
        expect(guardar.status).toBe(200);
        expect(await guardar.json()).toEqual({ ok: true });
      }

      const quitar = await fetch(`${servidor.urlBase}/api/favoritas/4`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      expect(quitar.status).toBe(200);
      expect(await quitar.json()).toEqual({ ok: true });

      const ids = await fetch(`${servidor.urlBase}/api/favoritas`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      expect(await ids.json()).toEqual({ ids: [1, 2, 3] });

      const filtradas = await fetch(
        `${servidor.urlBase}/templates?favoritas=1&busqueda=lectura&categoria=Lenguaje&pagina=2&limite=1`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      expect(filtradas.status).toBe(200);
      expect(await filtradas.json()).toEqual({
        templates: [
          {
            id: 3,
            name: 'Lectura avanzada',
            description: 'Desc 3',
            category: 'Lenguaje',
            thumbnail_url: '/3.png'
          }
        ],
        total: 2,
        pagina: 2,
        limite: 1
      });

      const publica = await fetch(`${servidor.urlBase}/templates`);
      expect(publica.status).toBe(200);
      const datosPublica = (await publica.json()) as { total: number };
      expect(datosPublica.total).toBe(4);
    } finally {
      await servidor.cerrar();
    }
  });

  test('caso límite: repetir PUT o DELETE no da error, las cuentas están aisladas e id inválido responde 404 sin consultar base', async () => {
    const servidor = await iniciarServidorPrueba({ plantillas: plantillasBase });
    const tokenAna = firmarTokenPrueba({ id: 10 });
    const tokenLuis = firmarTokenPrueba({ id: 20 });

    try {
      const invalido = await fetch(`${servidor.urlBase}/api/favoritas/abc`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${tokenAna}` }
      });
      expect(invalido.status).toBe(404);
      expect(servidor.plantillasRepo.consultasPorId).toBe(0);

      const primera = await fetch(`${servidor.urlBase}/api/favoritas/1`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${tokenAna}` }
      });
      const repetida = await fetch(`${servidor.urlBase}/api/favoritas/1`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${tokenAna}` }
      });
      expect(primera.status).toBe(200);
      expect(repetida.status).toBe(200);

      const borrarOtro = await fetch(`${servidor.urlBase}/api/favoritas/1`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${tokenLuis}` }
      });
      expect(borrarOtro.status).toBe(200);

      const idsAna = await fetch(`${servidor.urlBase}/api/favoritas`, {
        headers: { Authorization: `Bearer ${tokenAna}` }
      });
      expect(await idsAna.json()).toEqual({ ids: [1] });

      const idsLuis = await fetch(`${servidor.urlBase}/api/favoritas`, {
        headers: { Authorization: `Bearer ${tokenLuis}` }
      });
      expect(await idsLuis.json()).toEqual({ ids: [] });

      const favoritasLuis = await fetch(`${servidor.urlBase}/templates?favoritas=1`, {
        headers: { Authorization: `Bearer ${tokenLuis}` }
      });
      expect(favoritasLuis.status).toBe(200);
      expect(await favoritasLuis.json()).toMatchObject({ templates: [], total: 0 });

      const quitarUna = await fetch(`${servidor.urlBase}/api/favoritas/1`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${tokenAna}` }
      });
      const quitarOtra = await fetch(`${servidor.urlBase}/api/favoritas/1`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${tokenAna}` }
      });
      expect(quitarUna.status).toBe(200);
      expect(quitarOtra.status).toBe(200);
    } finally {
      await servidor.cerrar();
    }
  });

  test('caso de error: 404 si plantilla no existe, 401 sin sesión en favoritas y /templates?favoritas=1, 400 valor inválido y 500 fallo DB', async () => {
    const servidor = await iniciarServidorPrueba({ plantillas: plantillasBase });
    const token = firmarTokenPrueba({ id: 10 });

    try {
      expect((await fetch(`${servidor.urlBase}/api/favoritas`)).status).toBe(401);
      expect(
        (await fetch(`${servidor.urlBase}/api/favoritas/1`, { method: 'PUT' })).status
      ).toBe(401);
      expect(
        (await fetch(`${servidor.urlBase}/api/favoritas/1`, { method: 'DELETE' })).status
      ).toBe(401);
      expect((await fetch(`${servidor.urlBase}/templates?favoritas=1`)).status).toBe(401);

      const filtroInvalido = await fetch(`${servidor.urlBase}/templates?favoritas=si`);
      expect(filtroInvalido.status).toBe(400);

      const putNoExiste = await fetch(`${servidor.urlBase}/api/favoritas/999`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` }
      });
      expect(putNoExiste.status).toBe(404);

      const delNoExiste = await fetch(`${servidor.urlBase}/api/favoritas/999`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      expect(delNoExiste.status).toBe(404);

      servidor.favoritasRepo.fallar = true;
      const errorDb = await fetch(`${servidor.urlBase}/api/favoritas`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      expect(errorDb.status).toBe(500);
    } finally {
      await servidor.cerrar();
    }
  });
});
