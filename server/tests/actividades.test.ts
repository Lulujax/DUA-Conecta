import { describe, expect, test } from 'bun:test';
import { LONGITUD_MAXIMA_NOMBRE_ACTIVIDAD } from '../src/modules/actividades/servicio';
import { firmarTokenPrueba, iniciarServidorPrueba } from './ayudantes';

describe('Módulo de actividades', () => {
  test('caso feliz: crear, listar sin elements ordenado por updated_at desc, obtener, actualizar y eliminar', async () => {
    const fechaAntigua = new Date('2026-01-01T10:00:00.000Z');
    const fechaReciente = new Date('2026-06-01T10:00:00.000Z');
    const servidor = await iniciarServidorPrueba({
      actividades: [
        {
          id: 1,
          user_id: 10,
          name: 'Antigua',
          elements: [{ type: 'text', text: 'Pesado' }],
          preview_img: '/a.png',
          template_id: 'tpl-1',
          category: 'Lenguaje',
          thumbnail_url: '/t1.png',
          created_at: fechaAntigua,
          updated_at: fechaAntigua
        },
        {
          id: 2,
          user_id: 10,
          name: 'Reciente',
          elements: [{ type: 'image', src: 'data:image/png;base64,AAA' }],
          preview_img: '/b.png',
          template_id: 'tpl-2',
          category: 'Ciencias',
          thumbnail_url: '/t2.png',
          created_at: fechaAntigua,
          updated_at: fechaReciente
        }
      ]
    });
    const token = firmarTokenPrueba({ id: 10, email: 'profe@escuela.cl' });

    try {
      const listado = await fetch(`${servidor.urlBase}/api/activities`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      expect(listado.status).toBe(200);
      const datosListado = (await listado.json()) as {
        activities: Array<Record<string, unknown>>;
      };
      expect(datosListado.activities.length).toBe(2);
      expect(datosListado.activities[0]?.id).toBe(2);
      expect(datosListado.activities[1]?.id).toBe(1);
      expect('elements' in (datosListado.activities[0] ?? {})).toBe(false);
      expect(Object.keys(datosListado.activities[0] ?? {}).sort()).toEqual([
        'category',
        'created_at',
        'id',
        'name',
        'preview_img',
        'template_id',
        'thumbnail_url',
        'updated_at'
      ]);

      const creada = await fetch(`${servidor.urlBase}/api/activities`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name: 'Nueva ficha',
          elements: [{ type: 'text', content: 'Hola' }],
          previewImg: '/preview.png'
        })
      });
      expect(creada.status).toBe(200);
      const datosCreada = (await creada.json()) as {
        success: boolean;
        activityId: number;
        activity: { id: number };
      };
      expect(datosCreada.success).toBe(true);
      expect(datosCreada.activityId).toBe(3);

      const detalle = await fetch(`${servidor.urlBase}/api/activities/3`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      expect(detalle.status).toBe(200);
      const datosDetalle = (await detalle.json()) as {
        activity: { id: number; name: string; elements: unknown[] };
      };
      expect(datosDetalle.activity.name).toBe('Nueva ficha');
      expect(datosDetalle.activity.elements.length).toBe(1);

      const actualizada = await fetch(`${servidor.urlBase}/api/activities/3`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name: 'Ficha editada',
          elements: []
        })
      });
      expect(actualizada.status).toBe(200);
      expect(await actualizada.json()).toEqual({ success: true, message: 'Cambios guardados.' });

      const eliminada = await fetch(`${servidor.urlBase}/api/activities/3`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      expect(eliminada.status).toBe(200);
      expect(await eliminada.json()).toEqual({ success: true });
    } finally {
      await servidor.cerrar();
    }
  });

  test('caso límite: id inválido responde 404 sin consultar la base y actividad ajena responde 404', async () => {
    const servidor = await iniciarServidorPrueba({
      actividades: [
        {
          id: 1,
          user_id: 10,
          name: 'Privada de usuario 10',
          elements: [],
          preview_img: null,
          template_id: null,
          category: null,
          thumbnail_url: null
        }
      ]
    });
    const tokenDueno = firmarTokenPrueba({ id: 10 });
    const tokenOtro = firmarTokenPrueba({ id: 20 });

    try {
      const getInvalido = await fetch(`${servidor.urlBase}/api/activities/no-es-numero`, {
        headers: { Authorization: `Bearer ${tokenDueno}` }
      });
      expect(getInvalido.status).toBe(404);
      expect(await getInvalido.json()).toEqual({ error: 'Actividad no encontrada.' });

      const putInvalido = await fetch(`${servidor.urlBase}/api/activities/2147483648`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenDueno}`
        },
        body: JSON.stringify({ name: 'X', elements: [] })
      });
      expect(putInvalido.status).toBe(404);

      const delInvalido = await fetch(`${servidor.urlBase}/api/activities/0`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${tokenDueno}` }
      });
      expect(delInvalido.status).toBe(404);
      expect(servidor.actividadesRepo.consultasPorId).toBe(0);

      const verAjena = await fetch(`${servidor.urlBase}/api/activities/1`, {
        headers: { Authorization: `Bearer ${tokenOtro}` }
      });
      expect(verAjena.status).toBe(404);
      expect(await verAjena.json()).toEqual({ error: 'Actividad no encontrada.' });

      const editarAjena = await fetch(`${servidor.urlBase}/api/activities/1`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenOtro}`
        },
        body: JSON.stringify({ name: 'Intento', elements: [] })
      });
      expect(editarAjena.status).toBe(404);

      const borrarAjena = await fetch(`${servidor.urlBase}/api/activities/1`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${tokenOtro}` }
      });
      expect(borrarAjena.status).toBe(404);
    } finally {
      await servidor.cerrar();
    }
  });

  test('caso de error: elements no arreglo, cuerpo ausente, tipos inválidos y sin sesión', async () => {
    const servidor = await iniciarServidorPrueba();
    const token = firmarTokenPrueba({ id: 10 });

    try {
      const sinSesion = await fetch(`${servidor.urlBase}/api/activities`);
      expect(sinSesion.status).toBe(401);

      const sinCuerpo = await fetch(`${servidor.urlBase}/api/activities`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      expect(sinCuerpo.status).toBe(400);

      const elementsObjeto = await fetch(`${servidor.urlBase}/api/activities`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ name: 'Ficha', elements: { no: 'arreglo' } })
      });
      expect(elementsObjeto.status).toBe(400);
      expect(await elementsObjeto.json()).toEqual({ error: 'Datos incompletos.' });

      const nombreNoTexto = await fetch(`${servidor.urlBase}/api/activities`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ name: 123, elements: [] })
      });
      expect(nombreNoTexto.status).toBe(400);

      const previewNoTexto = await fetch(`${servidor.urlBase}/api/activities`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ name: 'Ficha', elements: [], previewImg: 999 })
      });
      expect(previewNoTexto.status).toBe(400);

      servidor.actividadesRepo.fallarAlListar = true;
      const errorDb = await fetch(`${servidor.urlBase}/api/activities`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      expect(errorDb.status).toBe(500);
    } finally {
      await servidor.cerrar();
    }
  });

  test('duplicar caso feliz: devuelve 201 con formato de crear, copia contenido independiente y aparece primero', async () => {
    const fechaAntigua = new Date('2026-01-01T10:00:00.000Z');
    const servidor = await iniciarServidorPrueba({
      actividades: [
        {
          id: 1,
          user_id: 10,
          name: 'Lectura inicial',
          elements: [{ id: 'e1', type: 'text', content: 'Original' }],
          preview_img: '/prev-1.png',
          template_id: 'tpl-7',
          category: 'Lenguaje',
          thumbnail_url: '/thumb-1.png',
          created_at: fechaAntigua,
          updated_at: fechaAntigua
        }
      ]
    });
    const token = firmarTokenPrueba({ id: 10 });

    try {
      const creada = await fetch(`${servidor.urlBase}/api/activities`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name: 'Referencia',
          elements: [],
          previewImg: '/prev-ref.png',
          templateId: 'tpl-ref',
          category: 'Ciencias',
          thumbnailUrl: '/thumb-ref.png'
        })
      });
      const datosCrear = (await creada.json()) as { activity: Record<string, unknown> };

      const respuesta = await fetch(`${servidor.urlBase}/api/activities/1/duplicar`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      expect(respuesta.status).toBe(201);
      const datosCopia = (await respuesta.json()) as {
        activity: {
          id: number;
          name: string;
          preview_img: string | null;
          template_id: string | null;
          category: string | null;
          thumbnail_url: string | null;
        };
      };
      expect(Object.keys(datosCopia.activity).sort()).toEqual(
        Object.keys(datosCrear.activity).sort()
      );
      expect(datosCopia.activity.id).not.toBe(1);
      expect(datosCopia.activity.name).toBe('Copia de Lectura inicial');
      expect(datosCopia.activity.preview_img).toBe('/prev-1.png');
      expect(datosCopia.activity.template_id).toBe('tpl-7');
      expect(datosCopia.activity.category).toBe('Lenguaje');
      expect(datosCopia.activity.thumbnail_url).toBe('/thumb-1.png');

      const listado = await fetch(`${servidor.urlBase}/api/activities`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const datosListado = (await listado.json()) as { activities: Array<{ id: number }> };
      expect(datosListado.activities[0]?.id).toBe(datosCopia.activity.id);

      const detalleCopia = await fetch(
        `${servidor.urlBase}/api/activities/${datosCopia.activity.id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const cuerpoCopia = (await detalleCopia.json()) as {
        activity: { elements: Array<{ id: string; type: string; content: string }> };
      };
      expect(cuerpoCopia.activity.elements).toEqual([
        { id: 'e1', type: 'text', content: 'Original' }
      ]);

      await fetch(`${servidor.urlBase}/api/activities/${datosCopia.activity.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name: 'Copia modificada',
          elements: [{ id: 'e1', type: 'text', content: 'Editado' }]
        })
      });

      const detalleOriginal = await fetch(`${servidor.urlBase}/api/activities/1`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const cuerpoOriginal = (await detalleOriginal.json()) as {
        activity: { name: string; elements: Array<{ id: string; type: string; content: string }> };
      };
      expect(cuerpoOriginal.activity.name).toBe('Lectura inicial');
      expect(cuerpoOriginal.activity.elements).toEqual([
        { id: 'e1', type: 'text', content: 'Original' }
      ]);
    } finally {
      await servidor.cerrar();
    }
  });

  test('duplicar caso límite: recorta nombre al máximo permitido e ignora id inválido sin consultar base', async () => {
    const nombreAlLimite = 'A'.repeat(LONGITUD_MAXIMA_NOMBRE_ACTIVIDAD);
    const servidor = await iniciarServidorPrueba({
      actividades: [
        {
          id: 1,
          user_id: 10,
          name: nombreAlLimite,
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
      const idInvalido = await fetch(`${servidor.urlBase}/api/activities/no-valido/duplicar`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      expect(idInvalido.status).toBe(404);
      expect(servidor.actividadesRepo.consultasPorId).toBe(0);

      const respuesta = await fetch(`${servidor.urlBase}/api/activities/1/duplicar`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      expect(respuesta.status).toBe(201);
      const datos = (await respuesta.json()) as { activity: { name: string } };
      expect(datos.activity.name.startsWith('Copia de ')).toBe(true);
      expect(datos.activity.name.length).toBe(LONGITUD_MAXIMA_NOMBRE_ACTIVIDAD);
    } finally {
      await servidor.cerrar();
    }
  });

  test('duplicar caso de error: 404 idéntico si no existe o es de otra cuenta y 401 sin sesión', async () => {
    const servidor = await iniciarServidorPrueba({
      actividades: [
        {
          id: 1,
          user_id: 10,
          name: 'Actividad privada',
          elements: [],
          preview_img: null,
          template_id: null,
          category: null,
          thumbnail_url: null
        }
      ]
    });
    const tokenDueno = firmarTokenPrueba({ id: 10 });
    const tokenOtro = firmarTokenPrueba({ id: 20 });

    try {
      const sinSesion = await fetch(`${servidor.urlBase}/api/activities/1/duplicar`, {
        method: 'POST'
      });
      expect(sinSesion.status).toBe(401);

      const inexistente = await fetch(`${servidor.urlBase}/api/activities/999/duplicar`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${tokenDueno}` }
      });
      const ajena = await fetch(`${servidor.urlBase}/api/activities/1/duplicar`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${tokenOtro}` }
      });
      expect(inexistente.status).toBe(404);
      expect(ajena.status).toBe(404);
      expect(await ajena.json()).toEqual(await inexistente.json());
    } finally {
      await servidor.cerrar();
    }
  });
});
