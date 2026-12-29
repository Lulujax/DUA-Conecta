import { describe, expect, test } from 'bun:test';
import { firmarTokenPrueba, iniciarServidorPrueba } from './ayudantes';

describe('Módulo de imágenes', () => {
  test('caso feliz: busca en Pixabay, hace respaldo en Pexels y sirve alias /api/pixabay', async () => {
    const servidor = await iniciarServidorPrueba({
      funcionFetchImagenes: async (entrada) => {
        const url = String(entrada);
        if (url.includes('pixabay.com/api') && url.includes('q=sol')) {
          return new Response(
            JSON.stringify({
              hits: [
                {
                  webformatURL: 'https://cdn.pixabay.com/sol.jpg',
                  previewURL: 'https://cdn.pixabay.com/sol-prev.jpg',
                  tags: 'sol, cielo'
                }
              ]
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          );
        }
        if (url.includes('pixabay.com/api') && url.includes('q=luna')) {
          return new Response(JSON.stringify({ hits: [] }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
          });
        }
        if (url.includes('api.pexels.com')) {
          return new Response(
            JSON.stringify({
              photos: [
                {
                  src: {
                    large2x: 'https://images.pexels.com/luna.jpg',
                    small: 'https://images.pexels.com/luna-small.jpg'
                  },
                  alt: 'luna llena'
                }
              ]
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          );
        }
        return new Response('no encontrado', { status: 404 });
      }
    });

    try {
      const busqueda = await fetch(`${servidor.urlBase}/api/search-images?query=sol`);
      expect(busqueda.status).toBe(200);
      expect(await busqueda.json()).toEqual({
        success: true,
        hits: [
          {
            webformatURL: 'https://cdn.pixabay.com/sol.jpg',
            previewURL: 'https://cdn.pixabay.com/sol-prev.jpg',
            tags: 'sol, cielo'
          }
        ]
      });

      const respaldoPexels = await fetch(`${servidor.urlBase}/api/pixabay?q=luna`);
      expect(respaldoPexels.status).toBe(200);
      expect(await respaldoPexels.json()).toEqual({
        hits: [
          {
            webformatURL: 'https://images.pexels.com/luna.jpg',
            previewURL: 'https://images.pexels.com/luna-small.jpg',
            tags: 'luna llena'
          }
        ]
      });
    } finally {
      await servidor.cerrar();
    }
  });

  test('image-proxy acepta imagen válida y hasta 3 redirecciones a hosts permitidos', async () => {
    const bytesImagen = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
    const servidor = await iniciarServidorPrueba({
      funcionFetchImagenes: async (entrada, opciones) => {
        expect(opciones?.redirect).toBe('manual');
        const url = String(entrada);
        if (url === 'https://pixabay.com/paso-1') {
          return new Response(null, {
            status: 302,
            headers: { location: 'https://cdn.pixabay.com/paso-2' }
          });
        }
        if (url === 'https://cdn.pixabay.com/paso-2') {
          return new Response(null, {
            status: 302,
            headers: { location: 'https://images.pexels.com/paso-3' }
          });
        }
        if (url === 'https://images.pexels.com/paso-3') {
          return new Response(null, {
            status: 301,
            headers: { location: 'https://pexels.com/final.png' }
          });
        }
        return new Response(bytesImagen, {
          status: 200,
          headers: { 'Content-Type': 'image/png' }
        });
      }
    });
    const token = firmarTokenPrueba({ id: 1 });

    try {
      const destino = encodeURIComponent('https://pixabay.com/paso-1');
      const respuesta = await fetch(`${servidor.urlBase}/api/image-proxy?url=${destino}`, {
        headers: { Authorization: `Bearer ${token}`, Origin: 'http://localhost:5173' }
      });
      expect(respuesta.status).toBe(200);
      expect(respuesta.headers.get('access-control-allow-origin')).toBe('http://localhost:5173');
      expect(respuesta.headers.get('access-control-allow-credentials')).toBe('true');
      expect(respuesta.headers.get('content-type')).toContain('image/png');
      const recibido = new Uint8Array(await respuesta.arrayBuffer());
      expect(recibido).toEqual(bytesImagen);
    } finally {
      await servidor.cerrar();
    }
  });

  test('caso límite image-proxy: bloquea redirección a host prohibido, más de 3 saltos, tipo no imagen y más de 15 MB', async () => {
    const servidor = await iniciarServidorPrueba({
      funcionFetchImagenes: async (entrada) => {
        const url = String(entrada);
        if (url === 'https://pixabay.com/redir-maliciosa') {
          return new Response(null, {
            status: 302,
            headers: { location: 'https://atacante.example/secreto.png' }
          });
        }
        if (url.startsWith('https://pixabay.com/bucle')) {
          return new Response(null, {
            status: 302,
            headers: { location: 'https://cdn.pixabay.com/bucle-siguiente' }
          });
        }
        if (url === 'https://cdn.pixabay.com/bucle-siguiente') {
          return new Response(null, {
            status: 302,
            headers: { location: 'https://pixabay.com/bucle' }
          });
        }
        if (url === 'https://pixabay.com/html') {
          return new Response('<html>no imagen</html>', {
            status: 200,
            headers: { 'Content-Type': 'text/html' }
          });
        }
        if (url === 'https://pixabay.com/grande-cabecera') {
          return new Response(new Uint8Array([1, 2, 3]), {
            status: 200,
            headers: {
              'Content-Type': 'image/jpeg',
              'Content-Length': String(15 * 1024 * 1024 + 1)
            }
          });
        }
        if (url === 'https://pixabay.com/grande-cuerpo') {
          let bloquesEnviados = 0;
          const flujo = new ReadableStream<Uint8Array>({
            pull(controlador) {
              if (bloquesEnviados >= 16) {
                controlador.close();
                return;
              }
              bloquesEnviados += 1;
              controlador.enqueue(new Uint8Array(1024 * 1024));
            }
          });
          return new Response(flujo, {
            status: 200,
            headers: { 'Content-Type': 'image/png' }
          });
        }
        return new Response(null, { status: 404 });
      }
    });
    const token = firmarTokenPrueba({ id: 1 });

    try {
      const redirProhibida = await fetch(
        `${servidor.urlBase}/api/image-proxy?url=${encodeURIComponent('https://pixabay.com/redir-maliciosa')}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      expect(redirProhibida.status).toBe(403);
      expect(await redirProhibida.json()).toEqual({ error: 'Host no permitido.' });

      const demasiadosSaltos = await fetch(
        `${servidor.urlBase}/api/image-proxy?url=${encodeURIComponent('https://pixabay.com/bucle')}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      expect(demasiadosSaltos.status).toBe(502);

      const tipoNoImagen = await fetch(
        `${servidor.urlBase}/api/image-proxy?url=${encodeURIComponent('https://pixabay.com/html')}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      expect(tipoNoImagen.status).toBe(415);

      const grandeCabecera = await fetch(
        `${servidor.urlBase}/api/image-proxy?url=${encodeURIComponent('https://pixabay.com/grande-cabecera')}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      expect(grandeCabecera.status).toBe(413);

      const grandeCuerpo = await fetch(
        `${servidor.urlBase}/api/image-proxy?url=${encodeURIComponent('https://pixabay.com/grande-cuerpo')}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      expect(grandeCuerpo.status).toBe(413);
    } finally {
      await servidor.cerrar();
    }
  });

  test('casos de error: parámetros faltantes, sin proveedores, sin sesión y host inicial no permitido', async () => {
    const servidor = await iniciarServidorPrueba({
      configuracion: {
        clavePixabay: undefined,
        clavePexels: undefined
      }
    });
    const token = firmarTokenPrueba({ id: 1 });

    try {
      const sinQuery = await fetch(`${servidor.urlBase}/api/search-images`);
      expect(sinQuery.status).toBe(400);
      expect(await sinQuery.json()).toEqual({ error: 'El parámetro query es requerido.' });

      const sinQ = await fetch(`${servidor.urlBase}/api/pixabay`);
      expect(sinQ.status).toBe(400);
      expect(await sinQ.json()).toEqual({ error: 'El parámetro q es requerido.' });

      const sinClaves = await fetch(`${servidor.urlBase}/api/search-images?query=sol`);
      expect(sinClaves.status).toBe(500);
      expect(await sinClaves.json()).toEqual({
        error: 'No hay ninguna API de imágenes configurada.'
      });

      const proxySinSesion = await fetch(
        `${servidor.urlBase}/api/image-proxy?url=${encodeURIComponent('https://pixabay.com/a.png')}`
      );
      expect(proxySinSesion.status).toBe(401);

      const urlInvalida = await fetch(`${servidor.urlBase}/api/image-proxy?url=no-es-url`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      expect(urlInvalida.status).toBe(400);
      expect(await urlInvalida.json()).toEqual({ error: 'URL inválida.' });

      const hostProhibido = await fetch(
        `${servidor.urlBase}/api/image-proxy?url=${encodeURIComponent('https://ejemplo.com/a.png')}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      expect(hostProhibido.status).toBe(403);
      expect(await hostProhibido.json()).toEqual({ error: 'Host no permitido.' });
    } finally {
      await servidor.cerrar();
    }
  });

  test('avisa que el buscador falló en lugar de decir que no hay resultados', async () => {
    const servidor = await iniciarServidorPrueba({
      funcionFetchImagenes: async () => new Response('caído', { status: 503 })
    });

    try {
      const respuesta = await fetch(`${servidor.urlBase}/api/search-images?query=sol`);
      expect(respuesta.status).toBe(502);
      expect(await respuesta.json()).toEqual({
        error: 'El buscador de imágenes no respondió. Inténtalo de nuevo.'
      });
    } finally {
      await servidor.cerrar();
    }
  });

  test('image-proxy admite static.arasaac.org sin abrir otros hosts de arasaac ni redirecciones prohibidas', async () => {
    const bytesPng = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
    const servidor = await iniciarServidorPrueba({
      funcionFetchImagenes: async (entrada, opciones) => {
        expect(opciones?.redirect).toBe('manual');
        const url = String(entrada);
        if (url === 'https://static.arasaac.org/pictograms/2349/2349_500.png') {
          return new Response(bytesPng, {
            status: 200,
            headers: { 'Content-Type': 'image/png' }
          });
        }
        if (url === 'https://static.arasaac.org/redir-mala') {
          return new Response(null, {
            status: 302,
            headers: { location: 'https://api.arasaac.org/secreto.png' }
          });
        }
        return new Response(null, { status: 404 });
      }
    });
    const token = firmarTokenPrueba({ id: 1 });

    try {
      const valida = await fetch(
        `${servidor.urlBase}/api/image-proxy?url=${encodeURIComponent(
          'https://static.arasaac.org/pictograms/2349/2349_500.png'
        )}`,
        { headers: { Authorization: `Bearer ${token}`, Origin: 'http://localhost:5173' } }
      );
      expect(valida.status).toBe(200);
      expect(valida.headers.get('access-control-allow-origin')).toBe('http://localhost:5173');
      expect(valida.headers.get('access-control-allow-credentials')).toBe('true');
      expect(new Uint8Array(await valida.arrayBuffer())).toEqual(bytesPng);

      for (const prohibida of [
        'https://arasaac.org/pictograms/2349/2349_500.png',
        'https://api.arasaac.org/api/pictograms/es/search/comer',
        'https://sub.static.arasaac.org/a.png',
        'https://static.arasaac.org.atacante.example/a.png',
        'https://static.arasaac.org/redir-mala'
      ]) {
        const respuesta = await fetch(
          `${servidor.urlBase}/api/image-proxy?url=${encodeURIComponent(prohibida)}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        expect({ prohibida, estado: respuesta.status }).toEqual({ prohibida, estado: 403 });
      }
    } finally {
      await servidor.cerrar();
    }
  });
});
