import { describe, expect, test } from 'bun:test';
import { LIMITE_MAXIMO, LIMITE_POR_DEFECTO, leerConsultaPlantillas } from '../src/modules/plantillas/consulta';
import { escaparPatron, quitarAcentos } from '../src/modules/plantillas/repositorio';
import { iniciarServidorPrueba } from './ayudantes';

describe('Módulo de plantillas', () => {
  const plantillasBase = [
    {
      id: 1,
      name: 'Ficha de lectura',
      description: 'Plantilla base',
      category: 'Lenguaje',
      thumbnail_url: '/thumb1.png',
      base_elements: [{ type: 'text', content: 'Hola' }]
    },
    {
      id: 2,
      name: 'Ficha matemática',
      description: null,
      category: 'Matemática',
      thumbnail_url: null,
      base_elements: []
    }
  ];

  test('caso feliz: lista sin el contenido de la hoja y obtiene una completa por id', async () => {
    const servidor = await iniciarServidorPrueba({ plantillas: plantillasBase });
    try {
      const lista = await fetch(`${servidor.urlBase}/templates`);
      expect(lista.status).toBe(200);
      expect(await lista.json()).toEqual({
        templates: plantillasBase.map(({ base_elements, ...resumen }) => resumen),
        total: 2,
        pagina: 1,
        limite: LIMITE_POR_DEFECTO
      });

      const detalle = await fetch(`${servidor.urlBase}/templates/1`);
      expect(detalle.status).toBe(200);
      expect(await detalle.json()).toEqual({ template: plantillasBase[0] });
      expect(servidor.plantillasRepo.consultasPorId).toBe(1);
    } finally {
      await servidor.cerrar();
    }
  });

  test('caso límite: id inválido responde 404 sin consultar la base', async () => {
    const servidor = await iniciarServidorPrueba({ plantillas: plantillasBase });
    try {
      for (const idInvalido of ['abc', '0', '-3', '2147483648', '1.5']) {
        const respuesta = await fetch(`${servidor.urlBase}/templates/${idInvalido}`);
        expect(respuesta.status).toBe(404);
        expect(await respuesta.json()).toEqual({ error: 'Plantilla no encontrada' });
      }
      expect(servidor.plantillasRepo.consultasPorId).toBe(0);
    } finally {
      await servidor.cerrar();
    }
  });

  test('caso de error: plantilla inexistente responde 404 y fallo del repositorio responde 500', async () => {
    const servidor = await iniciarServidorPrueba({ plantillas: plantillasBase });
    try {
      const noExiste = await fetch(`${servidor.urlBase}/templates/999`);
      expect(noExiste.status).toBe(404);
      expect(await noExiste.json()).toEqual({ error: 'Plantilla no encontrada' });
      expect(servidor.plantillasRepo.consultasPorId).toBe(1);

      servidor.plantillasRepo.fallarAlListar = true;
      const errorLista = await fetch(`${servidor.urlBase}/templates`);
      expect(errorLista.status).toBe(500);
      expect(await errorLista.json()).toEqual({ error: 'No se pudieron cargar las plantillas' });
    } finally {
      await servidor.cerrar();
    }
  });

  test('caso feliz: reparte miles de plantillas por página y busca entre todas', async () => {
    const muchas = Array.from({ length: 3000 }, (_, indice) => ({
      id: indice + 1,
      name: indice === 2499 ? 'Emoción escondida' : `Plantilla ${indice + 1}`,
      description: null,
      category: indice % 2 === 0 ? 'Conducta' : 'Inglés',
      thumbnail_url: null,
      base_elements: []
    }));
    const servidor = await iniciarServidorPrueba({ plantillas: muchas });
    try {
      const pedir = async (consulta: string) =>
        (await (await fetch(`${servidor.urlBase}/templates${consulta}`)).json()) as {
          templates: { id: number }[];
          total: number;
        };

      const primera = await pedir('');
      expect(primera.templates.length).toBe(LIMITE_POR_DEFECTO);
      expect(primera.total).toBe(3000);

      const segunda = await pedir('?pagina=2&limite=10');
      expect(segunda.templates.map(({ id }) => id)).toEqual([11, 12, 13, 14, 15, 16, 17, 18, 19, 20]);

      const buscada = await pedir('?busqueda=EMOCION');
      expect(buscada.templates.map(({ id }) => id)).toEqual([2500]);
      expect(buscada.total).toBe(1);

      expect((await pedir(`?categoria=${encodeURIComponent('Inglés')}`)).total).toBe(1500);
    } finally {
      await servidor.cerrar();
    }
  });

  test('caso límite: una página después de la última llega vacía con el total correcto', async () => {
    const servidor = await iniciarServidorPrueba({ plantillas: plantillasBase });
    try {
      const respuesta = await fetch(`${servidor.urlBase}/templates?pagina=9`);
      expect(respuesta.status).toBe(200);
      expect(await respuesta.json()).toMatchObject({ templates: [], total: 2, pagina: 9 });
    } finally {
      await servidor.cerrar();
    }
  });

  test('caso de error: rechaza páginas, cantidades y textos inválidos', async () => {
    const servidor = await iniciarServidorPrueba({ plantillas: plantillasBase });
    try {
      const invalidas = [
        'pagina=0',
        'pagina=-1',
        'pagina=abc',
        'pagina=1.5',
        'pagina=1&pagina=2',
        'limite=0',
        `limite=${LIMITE_MAXIMO + 1}`,
        `busqueda=${'a'.repeat(101)}`
      ];
      for (const consulta of invalidas) {
        const respuesta = await fetch(`${servidor.urlBase}/templates?${consulta}`);
        expect({ consulta, estado: respuesta.status }).toEqual({ consulta, estado: 400 });
      }
      expect(() => leerConsultaPlantillas(null)).toThrow();
    } finally {
      await servidor.cerrar();
    }
  });

  test('la búsqueda ignora acentos y trata los comodines como texto', () => {
    expect(quitarAcentos('EMOCIÓN Niño')).toBe('emocion nino');
    expect(quitarAcentos('')).toBe('');
    expect(escaparPatron('100%_a\\b')).toBe('100\\%\\_a\\\\b');
  });
});
