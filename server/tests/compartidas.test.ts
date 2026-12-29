import { describe, expect, test } from 'bun:test';
import {
  calcularHashCodigo,
  esCodigoCompartidoValido,
  generarCodigoCompartido
} from '../src/modules/compartidas/codigo';
import { firmarTokenPrueba, iniciarServidorPrueba } from './ayudantes';

describe('Módulo de actividades compartidas', () => {
  test('caso feliz: crea enlace con hash SHA-256, consulta pública solo expone nombre y elementos, copia en otra cuenta y deja de compartir', async () => {
    const servidor = await iniciarServidorPrueba({
      actividades: [
        {
          id: 1,
          user_id: 10,
          name: 'Cuento ilustrado',
          elements: [{ id: 't1', type: 'text', content: 'Había una vez' }],
          preview_img: '/prev.png',
          template_id: 'tpl-3',
          category: 'Lenguaje',
          thumbnail_url: '/thumb.png'
        }
      ]
    });
    const tokenDuena = firmarTokenPrueba({ id: 10, name: 'Profe Ana', email: 'ana@escuela.cl' });
    const tokenOtra = firmarTokenPrueba({ id: 20, name: 'Profe Luis', email: 'luis@escuela.cl' });

    try {
      const estadoAntes = await fetch(`${servidor.urlBase}/api/activities/1/enlace`, {
        headers: { Authorization: `Bearer ${tokenDuena}` }
      });
      expect(estadoAntes.status).toBe(200);
      expect(await estadoAntes.json()).toEqual({ compartida: false });

      const crear = await fetch(`${servidor.urlBase}/api/activities/1/enlace`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${tokenDuena}` }
      });
      expect(crear.status).toBe(201);
      const { codigo } = (await crear.json()) as { codigo: string };
      expect(esCodigoCompartidoValido(codigo)).toBe(true);
      expect(Buffer.from(codigo, 'base64url').length).toBe(32);

      const hashGuardado = servidor.compartidasRepo.enlaces.get(1);
      expect(hashGuardado).toBe(calcularHashCodigo(codigo));
      expect(hashGuardado).not.toBe(codigo);

      const estadoDespues = await fetch(`${servidor.urlBase}/api/activities/1/enlace`, {
        headers: { Authorization: `Bearer ${tokenDuena}` }
      });
      expect(await estadoDespues.json()).toEqual({ compartida: true });

      const publica = await fetch(`${servidor.urlBase}/api/compartidas/${codigo}`);
      expect(publica.status).toBe(200);
      const datosPublica = (await publica.json()) as {
        actividad: Record<string, unknown>;
      };
      expect(Object.keys(datosPublica.actividad).sort()).toEqual(['elements', 'name']);
      expect(datosPublica.actividad).toEqual({
        name: 'Cuento ilustrado',
        elements: [{ id: 't1', type: 'text', content: 'Había una vez' }]
      });

      const copia = await fetch(`${servidor.urlBase}/api/compartidas/${codigo}/copia`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${tokenOtra}` }
      });
      expect(copia.status).toBe(201);
      const datosCopia = (await copia.json()) as {
        activity: {
          id: number;
          name: string;
          preview_img: string | null;
          template_id: string | null;
          category: string | null;
          thumbnail_url: string | null;
        };
      };
      expect(datosCopia.activity.id).toBe(2);
      expect(datosCopia.activity.name).toBe('Cuento ilustrado');
      expect(datosCopia.activity.preview_img).toBe('/prev.png');
      expect(datosCopia.activity.template_id).toBe('tpl-3');
      expect(datosCopia.activity.category).toBe('Lenguaje');
      expect(datosCopia.activity.thumbnail_url).toBe('/thumb.png');

      await fetch(`${servidor.urlBase}/api/activities/2`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenOtra}`
        },
        body: JSON.stringify({
          name: 'Cuento adaptado',
          elements: [{ id: 't1', type: 'text', content: 'Cambiado' }]
        })
      });

      const original = await fetch(`${servidor.urlBase}/api/activities/1`, {
        headers: { Authorization: `Bearer ${tokenDuena}` }
      });
      const datosOriginal = (await original.json()) as {
        activity: { name: string; elements: Array<{ content: string }> };
      };
      expect(datosOriginal.activity.name).toBe('Cuento ilustrado');
      expect(datosOriginal.activity.elements[0]?.content).toBe('Había una vez');

      const revocar = await fetch(`${servidor.urlBase}/api/activities/1/enlace`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${tokenDuena}` }
      });
      expect(revocar.status).toBe(200);
      expect(await revocar.json()).toEqual({ ok: true });

      const estadoFinal = await fetch(`${servidor.urlBase}/api/activities/1/enlace`, {
        headers: { Authorization: `Bearer ${tokenDuena}` }
      });
      expect(await estadoFinal.json()).toEqual({ compartida: false });

      const trasRevocar = await fetch(`${servidor.urlBase}/api/compartidas/${codigo}`);
      expect(trasRevocar.status).toBe(404);
      const mensajeRevocado = await trasRevocar.json();

      const inexistente = await fetch(
        `${servidor.urlBase}/api/compartidas/${generarCodigoCompartido()}`
      );
      expect(inexistente.status).toBe(404);
      expect(await inexistente.json()).toEqual(mensajeRevocado);
    } finally {
      await servidor.cerrar();
    }
  });

  test('caso límite: recrear invalida el anterior, borrar la actividad invalida el enlace, formato inválido no consulta base y el código nunca llega a los registros', async () => {
    const lineasRegistro: string[] = [];
    const salidaRegistro = {
      debug: (linea: string) => lineasRegistro.push(linea),
      info: (linea: string) => lineasRegistro.push(linea),
      warn: (linea: string) => lineasRegistro.push(linea),
      error: (linea: string) => lineasRegistro.push(linea)
    };

    const servidor = await iniciarServidorPrueba({
      configuracion: { nivelRegistro: 'debug' },
      salidaRegistro,
      actividades: [
        {
          id: 1,
          user_id: 10,
          name: 'Actividad temporal',
          elements: [],
          preview_img: null,
          template_id: null,
          category: null,
          thumbnail_url: null
        }
      ]
    });
    const token = firmarTokenPrueba({ id: 10 });

    try {
      for (const codigoMalo of ['corto', 'a'.repeat(42), 'a'.repeat(44), `${'a'.repeat(42)}=`]) {
        const respuesta = await fetch(
          `${servidor.urlBase}/api/compartidas/${encodeURIComponent(codigoMalo)}`
        );
        expect(respuesta.status).toBe(404);
      }
      expect(servidor.compartidasRepo.consultasPorHash).toBe(0);

      const primero = (await (
        await fetch(`${servidor.urlBase}/api/activities/1/enlace`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` }
        })
      ).json()) as { codigo: string };

      const segundo = (await (
        await fetch(`${servidor.urlBase}/api/activities/1/enlace`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` }
        })
      ).json()) as { codigo: string };

      expect(segundo.codigo).not.toBe(primero.codigo);
      expect((await fetch(`${servidor.urlBase}/api/compartidas/${primero.codigo}`)).status).toBe(
        404
      );
      expect((await fetch(`${servidor.urlBase}/api/compartidas/${segundo.codigo}`)).status).toBe(
        200
      );

      await fetch(`${servidor.urlBase}/api/activities/1`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      const trasBorrarActividad = await fetch(
        `${servidor.urlBase}/api/compartidas/${segundo.codigo}`
      );
      expect(trasBorrarActividad.status).toBe(404);

      const registroCompleto = lineasRegistro.join('\n');
      expect(registroCompleto.includes(primero.codigo)).toBe(false);
      expect(registroCompleto.includes(segundo.codigo)).toBe(false);
    } finally {
      await servidor.cerrar();
    }
  });

  test('caso de error: otra cuenta recibe 404, sin sesión recibe 401 y fallo de repositorio responde 500', async () => {
    const servidor = await iniciarServidorPrueba({
      actividades: [
        {
          id: 1,
          user_id: 10,
          name: 'Actividad ajena',
          elements: [],
          preview_img: null,
          template_id: null,
          category: null,
          thumbnail_url: null
        }
      ]
    });
    const tokenDuena = firmarTokenPrueba({ id: 10 });
    const tokenOtra = firmarTokenPrueba({ id: 20 });

    try {
      expect(
        (await fetch(`${servidor.urlBase}/api/activities/1/enlace`, { method: 'POST' })).status
      ).toBe(401);
      expect(
        (await fetch(`${servidor.urlBase}/api/activities/1/enlace`, { method: 'DELETE' })).status
      ).toBe(401);
      expect((await fetch(`${servidor.urlBase}/api/activities/1/enlace`)).status).toBe(401);

      const codigoValido = generarCodigoCompartido();
      expect(
        (
          await fetch(`${servidor.urlBase}/api/compartidas/${codigoValido}/copia`, {
            method: 'POST'
          })
        ).status
      ).toBe(401);

      for (const metodo of ['POST', 'DELETE', 'GET'] as const) {
        const ajena = await fetch(`${servidor.urlBase}/api/activities/1/enlace`, {
          method: metodo,
          headers: { Authorization: `Bearer ${tokenOtra}` }
        });
        const inexistente = await fetch(`${servidor.urlBase}/api/activities/999/enlace`, {
          method: metodo,
          headers: { Authorization: `Bearer ${tokenDuena}` }
        });
        expect(ajena.status).toBe(404);
        expect(inexistente.status).toBe(404);
        expect(await ajena.json()).toEqual(await inexistente.json());
      }

      servidor.compartidasRepo.fallar = true;
      const errorDb = await fetch(`${servidor.urlBase}/api/compartidas/${codigoValido}`);
      expect(errorDb.status).toBe(500);
    } finally {
      await servidor.cerrar();
    }
  });
});
