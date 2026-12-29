import { describe, expect, test } from 'bun:test';
import {
  CREDITO_ARASAAC,
  LIMITE_MAXIMO_PICTOGRAMAS,
  LIMITE_POR_DEFECTO_PICTOGRAMAS
} from '../src/modules/pictogramas/proveedor';
import { iniciarServidorPrueba } from './ayudantes';

describe('Módulo de pictogramas', () => {
  test('caso feliz: consulta ARASAAC codificando el texto, entrega formato esperado y crédito exacto', async () => {
    const urlsConsultadas: string[] = [];
    const servidor = await iniciarServidorPrueba({
      funcionFetchPictogramas: async (entrada, opciones) => {
        urlsConsultadas.push(String(entrada));
        expect(opciones?.signal).toBeDefined();
        return new Response(
          JSON.stringify([
            { _id: 2349, keywords: [{ keyword: 'comer' }, { keyword: 'alimentarse' }] },
            { _id: 6456, keywords: [{ keyword: 'agua fría' }] },
            { _id: 7000, keywords: [{ keyword: 'beber' }] }
          ]),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
    });

    try {
      const respuesta = await fetch(
        `${servidor.urlBase}/api/pictogramas?busqueda=${encodeURIComponent('agua fría')}&limite=2`
      );
      expect(respuesta.status).toBe(200);
      expect(urlsConsultadas).toEqual([
        'https://api.arasaac.org/api/pictograms/es/search/agua%20fr%C3%ADa'
      ]);
      expect(await respuesta.json()).toEqual({
        pictogramas: [
          {
            id: 2349,
            palabra: 'comer',
            url: 'https://static.arasaac.org/pictograms/2349/2349_500.png'
          },
          {
            id: 6456,
            palabra: 'agua fría',
            url: 'https://static.arasaac.org/pictograms/6456/6456_500.png'
          }
        ],
        credito: CREDITO_ARASAAC
      });
    } finally {
      await servidor.cerrar();
    }
  });

  test('caso límite: 404 de ARASAAC devuelve lista vacía, aplica límite por defecto/máximo y usa caché acotada', async () => {
    let llamadas = 0;
    let tiempoActual = 1000;
    const muchos = Array.from({ length: 60 }, (_, indice) => ({
      _id: indice + 1,
      keywords: [{ keyword: `palabra-${indice + 1}` }]
    }));

    const servidor = await iniciarServidorPrueba({
      opcionesProveedorPictogramas: {
        maximoEntradasCache: 2,
        ttlCacheMs: 5000,
        ahora: () => tiempoActual
      },
      funcionFetchPictogramas: async (entrada) => {
        llamadas += 1;
        const url = String(entrada);
        if (url.endsWith('/inexistente')) {
          return new Response('Not Found', { status: 404 });
        }
        if (url.endsWith('/muchos')) {
          return new Response(JSON.stringify(muchos), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
          });
        }
        return new Response(
          JSON.stringify([
            { _id: 10, keywords: [{ keyword: 'sol' }] },
            { _id: 10, keywords: [{ keyword: 'repetido' }] },
            { _id: 'malo', keywords: [{ keyword: 'ignorar' }] },
            { _id: 11, keywords: [] }
          ]),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
    });

    try {
      const sinResultados = await fetch(`${servidor.urlBase}/api/pictogramas?busqueda=inexistente`);
      expect(sinResultados.status).toBe(200);
      expect(await sinResultados.json()).toEqual({
        pictogramas: [],
        credito: CREDITO_ARASAAC
      });
      expect(llamadas).toBe(1);

      const sinResultadosCache = await fetch(
        `${servidor.urlBase}/api/pictogramas?busqueda=INEXISTENTE`
      );
      expect(sinResultadosCache.status).toBe(200);
      expect(llamadas).toBe(1);

      const defecto = await fetch(`${servidor.urlBase}/api/pictogramas?busqueda=muchos`);
      const datosDefecto = (await defecto.json()) as { pictogramas: unknown[] };
      expect(datosDefecto.pictogramas.length).toBe(LIMITE_POR_DEFECTO_PICTOGRAMAS);
      expect(llamadas).toBe(2);

      const maximo = await fetch(
        `${servidor.urlBase}/api/pictogramas?busqueda=muchos&limite=${LIMITE_MAXIMO_PICTOGRAMAS}`
      );
      const datosMaximo = (await maximo.json()) as { pictogramas: unknown[] };
      expect(datosMaximo.pictogramas.length).toBe(LIMITE_MAXIMO_PICTOGRAMAS);
      expect(llamadas).toBe(2);

      const mezclados = await fetch(`${servidor.urlBase}/api/pictogramas?busqueda=sol`);
      expect(mezclados.status).toBe(200);
      expect(await mezclados.json()).toEqual({
        pictogramas: [
          {
            id: 10,
            palabra: 'sol',
            url: 'https://static.arasaac.org/pictograms/10/10_500.png'
          },
          {
            id: 11,
            palabra: 'sol',
            url: 'https://static.arasaac.org/pictograms/11/11_500.png'
          }
        ],
        credito: CREDITO_ARASAAC
      });
      expect(llamadas).toBe(3);

      const expulsada = await fetch(`${servidor.urlBase}/api/pictogramas?busqueda=inexistente`);
      expect(expulsada.status).toBe(200);
      expect(llamadas).toBe(4);

      tiempoActual += 6000;
      const expirada = await fetch(`${servidor.urlBase}/api/pictogramas?busqueda=inexistente`);
      expect(expirada.status).toBe(200);
      expect(llamadas).toBe(5);
    } finally {
      await servidor.cerrar();
    }
  });

  test('caso de error: valida parámetros con 400 y responde 502 ante fallos o respuestas inválidas del banco', async () => {
    let modo: 'caido' | 'timeout' | 'json-malo' | 'forma-invalida' | 'items-invalidos' | 'ok' =
      'caido';
    const servidor = await iniciarServidorPrueba({
      funcionFetchPictogramas: async () => {
        if (modo === 'caido') {
          return new Response('error', { status: 503 });
        }
        if (modo === 'timeout') {
          throw new DOMException('Tiempo agotado', 'TimeoutError');
        }
        if (modo === 'json-malo') {
          return new Response('no-es-json', { status: 200 });
        }
        if (modo === 'forma-invalida') {
          return new Response(JSON.stringify({ error: 'inesperado' }), { status: 200 });
        }
        if (modo === 'items-invalidos') {
          return new Response(JSON.stringify([{ _id: 'abc' }, { sinId: true }]), { status: 200 });
        }
        return new Response(JSON.stringify([{ _id: 5, keywords: [{ keyword: 'pan' }] }]), {
          status: 200
        });
      }
    });

    try {
      for (const consulta of [
        '',
        'busqueda=%20%20',
        `busqueda=${'a'.repeat(101)}`,
        'busqueda=comer&limite=0',
        `busqueda=comer&limite=${LIMITE_MAXIMO_PICTOGRAMAS + 1}`,
        'busqueda=comer&limite=-2',
        'busqueda=comer&limite=abc',
        'busqueda=comer&limite=1.5',
        'busqueda=comer&limite=1&limite=2'
      ]) {
        const respuesta = await fetch(`${servidor.urlBase}/api/pictogramas?${consulta}`);
        expect({ consulta, estado: respuesta.status }).toEqual({ consulta, estado: 400 });
      }

      for (const fallo of ['caido', 'timeout', 'json-malo', 'forma-invalida', 'items-invalidos'] as const) {
        modo = fallo;
        const respuesta = await fetch(`${servidor.urlBase}/api/pictogramas?busqueda=pan`);
        expect({ fallo, estado: respuesta.status }).toEqual({ fallo, estado: 502 });
      }

      modo = 'ok';
      const reintento = await fetch(`${servidor.urlBase}/api/pictogramas?busqueda=pan`);
      expect(reintento.status).toBe(200);
      expect(await reintento.json()).toEqual({
        pictogramas: [
          {
            id: 5,
            palabra: 'pan',
            url: 'https://static.arasaac.org/pictograms/5/5_500.png'
          }
        ],
        credito: CREDITO_ARASAAC
      });
    } finally {
      await servidor.cerrar();
    }
  });
});
