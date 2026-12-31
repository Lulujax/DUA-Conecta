import type { Server } from 'http';
import type { AddressInfo } from 'net';
import jwt from 'jsonwebtoken';
import { crearApp } from '../src/app';
import type { ConfiguracionEntorno } from '../src/config/entorno';
import { crearServicioActividades } from '../src/modules/actividades/servicio';
import type {
  ActividadCompleta,
  ActividadCreada,
  ActividadResumen,
  RepositorioActividades
} from '../src/modules/actividades/repositorio';
import {
  crearServicioCompartidas
} from '../src/modules/compartidas/servicio';
import type {
  RepositorioCompartidas
} from '../src/modules/compartidas/repositorio';
import type { DatosCorreoRecuperacion, ServicioCorreo } from '../src/modules/cuentas/correo';
import type {
  RepositorioCuentas,
  UsuarioConClave
} from '../src/modules/cuentas/repositorio';
import { crearServicioCuentas } from '../src/modules/cuentas/servicio';
import type { VerificadorGoogle } from '../src/modules/cuentas/google';
import type { RepositorioFavoritas } from '../src/modules/favoritas/repositorio';
import { crearServicioFavoritas } from '../src/modules/favoritas/servicio';
import {
  crearProveedoresImagenes,
  type FuncionFetch
} from '../src/modules/imagenes/proveedores';
import { crearServicioImagenes } from '../src/modules/imagenes/servicio';
import {
  crearProveedorArasaac,
  type OpcionesProveedorArasaac
} from '../src/modules/pictogramas/proveedor';
import { crearServicioPictogramas } from '../src/modules/pictogramas/servicio';
import type {
  Plantilla,
  RepositorioPlantillas
} from '../src/modules/plantillas/repositorio';
import { quitarAcentos } from '../src/modules/plantillas/repositorio';
import { crearServicioPlantillas } from '../src/modules/plantillas/servicio';
import type {
  Proyecto,
  RepositorioProyectos
} from '../src/modules/proyectos/repositorio';
import { crearServicioProyectos } from '../src/modules/proyectos/servicio';
import { crearRegistro, type SalidaRegistro } from '../src/shared/registro';

export const SECRETO_PRUEBA = 'secreto-de-prueba-muy-largo-123456';

export function crearConfiguracionPrueba(
  parcial: Partial<ConfiguracionEntorno> = {}
): ConfiguracionEntorno {
  return {
    puerto: 0,
    entorno: 'test',
    urlBaseDatos: 'postgres://usuario:clave@localhost:5432/pruebas',
    secretoJwt: SECRETO_PRUEBA,
    urlFrontend: 'http://localhost:5173',
    origenesAdicionales: ['https://extra.ejemplo.cl'],
    clavePixabay: 'clave-pixabay-valida-12345',
    clavePexels: 'clave-pexels-valida-12345',
    smtp: {
      host: 'smtp.prueba.local',
      puerto: 587,
      usuario: 'noreply@prueba.local',
      contrasena: 'clave-smtp-prueba'
    },
    nivelRegistro: 'silent',
    ...parcial
  };
}

export interface RecuperacionEnMemoria {
  id: number;
  email: string;
  token: string;
  expires_at: Date;
  used: boolean;
  created_at: Date;
}

export interface RepositorioCuentasEnMemoria extends RepositorioCuentas {
  usuarios: UsuarioConClave[];
  recuperaciones: RecuperacionEnMemoria[];
}

export function crearRepositorioCuentasEnMemoria(
  iniciales: UsuarioConClave[] = []
): RepositorioCuentasEnMemoria {
  const usuarios: UsuarioConClave[] = iniciales.map((usuario) => ({ ...usuario }));
  const recuperaciones: RecuperacionEnMemoria[] = [];
  let siguienteUsuarioId = usuarios.reduce((maximo, u) => Math.max(maximo, u.id), 0) + 1;
  let siguienteRecuperacionId = 1;

  return {
    usuarios,
    recuperaciones,

    async buscarUsuarioPorCorreo(correoNormalizado) {
      const coincidencias = usuarios
        .filter((usuario) => usuario.email.toLowerCase() === correoNormalizado)
        .sort((a, b) => {
          const exactoA = a.email === correoNormalizado ? 0 : 1;
          const exactoB = b.email === correoNormalizado ? 0 : 1;
          if (exactoA !== exactoB) {
            return exactoA - exactoB;
          }
          return a.id - b.id;
        });
      return coincidencias[0] ? { ...coincidencias[0] } : null;
    },

    async buscarUsuarioPorId(id) {
      const encontrado = usuarios.find((usuario) => usuario.id === id);
      return encontrado ? { ...encontrado } : null;
    },

    async crearUsuario(datos) {
      const nuevo: UsuarioConClave = {
        id: siguienteUsuarioId,
        name: datos.nombre,
        email: datos.correo,
        password_hash: datos.hashContrasena
      };
      siguienteUsuarioId += 1;
      usuarios.push(nuevo);
      return { id: nuevo.id, name: nuevo.name, email: nuevo.email };
    },

    async actualizarContrasena(usuarioId, hashContrasena) {
      const encontrado = usuarios.find((usuario) => usuario.id === usuarioId);
      if (encontrado) {
        encontrado.password_hash = hashContrasena;
      }
    },

    async buscarUsuarioPorGoogle(idGoogle) {
      const encontrado = usuarios.find((usuario) => usuario.google_id === idGoogle);
      return encontrado ? { ...encontrado } : null;
    },

    async crearUsuarioGoogle(datos) {
      const nuevo: UsuarioConClave = {
        id: siguienteUsuarioId,
        name: datos.nombre,
        email: datos.correo,
        password_hash: null,
        google_id: datos.idGoogle
      };
      siguienteUsuarioId += 1;
      usuarios.push(nuevo);
      return { id: nuevo.id, name: nuevo.name, email: nuevo.email };
    },

    async vincularGoogle(usuarioId, idGoogle) {
      const encontrado = usuarios.find((usuario) => usuario.id === usuarioId);
      if (encontrado) {
        encontrado.google_id = idGoogle;
        encontrado.password_hash = null;
      }
    },

    async crearRecuperacion(datos) {
      recuperaciones.push({
        id: siguienteRecuperacionId,
        email: datos.correo,
        token: datos.token,
        expires_at: datos.expiraEn,
        used: false,
        created_at: new Date()
      });
      siguienteRecuperacionId += 1;
    },

    async buscarRecuperacionActiva(correoNormalizado, token) {
      const ahora = Date.now();
      const activas = recuperaciones
        .filter(
          (item) =>
            item.email.toLowerCase() === correoNormalizado &&
            item.token === token &&
            !item.used &&
            item.expires_at.getTime() > ahora
        )
        .sort((a, b) => b.created_at.getTime() - a.created_at.getTime());
      const encontrada = activas[0];
      return encontrada ? { id: encontrada.id } : null;
    },

    async marcarRecuperacionUsada(recuperacionId) {
      const item = recuperaciones.find((registro) => registro.id === recuperacionId);
      if (item) {
        item.used = true;
      }
    }
  };
}

export interface ServicioCorreoFalso extends ServicioCorreo {
  enviados: DatosCorreoRecuperacion[];
}

export function crearServicioCorreoFalso(configurado = true): ServicioCorreoFalso {
  const enviados: DatosCorreoRecuperacion[] = [];
  return {
    enviados,
    estaConfigurado: () => configurado,
    async enviarRecuperacion(datos) {
      enviados.push({ ...datos });
    }
  };
}

export interface RepositorioPlantillasEnMemoria extends RepositorioPlantillas {
  consultasPorId: number;
  fallarAlListar: boolean;
}

export function crearRepositorioPlantillasEnMemoria(
  iniciales: Plantilla[] = [],
  obtenerIdsFavoritas?: (usuarioId: number) => Set<number>
): RepositorioPlantillasEnMemoria {
  const plantillas = iniciales.map((plantilla) => ({ ...plantilla }));
  const repositorio: RepositorioPlantillasEnMemoria = {
    consultasPorId: 0,
    fallarAlListar: false,

    async listar({ busqueda, categoria, limite, salto, usuarioFavoritasId }) {
      if (repositorio.fallarAlListar) {
        throw new Error('Error simulado en base de datos');
      }
      const favoritasUsuario =
        usuarioFavoritasId !== undefined && obtenerIdsFavoritas
          ? obtenerIdsFavoritas(usuarioFavoritasId)
          : null;
      const coincidencias = plantillas
        .filter((plantilla) => !favoritasUsuario || favoritasUsuario.has(plantilla.id))
        .filter((plantilla) => !categoria || plantilla.category === categoria)
        .filter((plantilla) => quitarAcentos(plantilla.name).includes(quitarAcentos(busqueda)))
        .sort((a, b) => a.id - b.id);
      return {
        plantillas: coincidencias
          .slice(salto, salto + limite)
          .map(({ id, name, description, category, thumbnail_url }) => ({
            id,
            name,
            description,
            category,
            thumbnail_url
          })),
        total: coincidencias.length
      };
    },

    async buscarPorId(id) {
      repositorio.consultasPorId += 1;
      const encontrada = plantillas.find((plantilla) => plantilla.id === id);
      return encontrada ? { ...encontrada } : null;
    },

    async guardarPorNombre(nueva) {
      const existente = plantillas.find((plantilla) => plantilla.name === nueva.name);
      if (existente) {
        Object.assign(existente, nueva);
        return 'actualizada';
      }
      const id = plantillas.reduce((maximo, plantilla) => Math.max(maximo, plantilla.id), 0) + 1;
      plantillas.push({ ...nueva, id });
      return 'creada';
    }
  };
  return repositorio;
}

export interface RepositorioActividadesEnMemoria extends RepositorioActividades {
  actividades: ActividadCompleta[];
  consultasPorId: number;
  fallarAlListar: boolean;
}

export function crearRepositorioActividadesEnMemoria(
  iniciales: ActividadCompleta[] = []
): RepositorioActividadesEnMemoria {
  const actividades = iniciales.map((actividad) => ({
    ...actividad,
    elements: structuredClone(actividad.elements)
  }));
  let siguienteId = actividades.reduce((maximo, a) => Math.max(maximo, a.id), 0) + 1;

  const repositorio: RepositorioActividadesEnMemoria = {
    actividades,
    consultasPorId: 0,
    fallarAlListar: false,

    async crear(datos): Promise<ActividadCreada> {
      const ahora = new Date();
      const nueva: ActividadCompleta = {
        id: siguienteId,
        user_id: datos.usuarioId,
        name: datos.nombre,
        elements: structuredClone(datos.elementos),
        preview_img: datos.imagenVistaPrevia,
        template_id: datos.plantillaId,
        category: datos.categoria,
        thumbnail_url: datos.urlMiniatura,
        created_at: ahora,
        updated_at: ahora
      };
      siguienteId += 1;
      actividades.push(nueva);
      return {
        id: nueva.id,
        name: nueva.name,
        preview_img: nueva.preview_img,
        template_id: nueva.template_id,
        category: nueva.category,
        thumbnail_url: nueva.thumbnail_url,
        created_at: nueva.created_at,
        updated_at: nueva.updated_at
      };
    },

    async listarPorUsuario(usuarioId) {
      if (repositorio.fallarAlListar) {
        throw new Error('Error simulado en base de datos');
      }
      return actividades
        .filter((actividad) => actividad.user_id === usuarioId)
        .sort((a, b) => {
          const fechaA = a.updated_at ? new Date(a.updated_at).getTime() : 0;
          const fechaB = b.updated_at ? new Date(b.updated_at).getTime() : 0;
          if (fechaB !== fechaA) {
            return fechaB - fechaA;
          }
          return b.id - a.id;
        })
        .map((actividad): ActividadResumen => ({
          id: actividad.id,
          name: actividad.name,
          preview_img: actividad.preview_img,
          template_id: actividad.template_id,
          category: actividad.category,
          thumbnail_url: actividad.thumbnail_url,
          created_at: actividad.created_at,
          updated_at: actividad.updated_at
        }));
    },

    async buscarPorIdYUsuario(id, usuarioId) {
      repositorio.consultasPorId += 1;
      const encontrada = actividades.find(
        (actividad) => actividad.id === id && actividad.user_id === usuarioId
      );
      return encontrada
        ? { ...encontrada, elements: structuredClone(encontrada.elements) }
        : null;
    },

    async actualizar(id, usuarioId, datos) {
      repositorio.consultasPorId += 1;
      const encontrada = actividades.find(
        (actividad) => actividad.id === id && actividad.user_id === usuarioId
      );
      if (!encontrada) {
        return false;
      }
      encontrada.name = datos.nombre;
      encontrada.elements = structuredClone(datos.elementos);
      encontrada.preview_img = datos.imagenVistaPrevia ?? encontrada.preview_img;
      encontrada.updated_at = new Date();
      return true;
    },

    async eliminar(id, usuarioId) {
      repositorio.consultasPorId += 1;
      const indice = actividades.findIndex(
        (actividad) => actividad.id === id && actividad.user_id === usuarioId
      );
      if (indice === -1) {
        return false;
      }
      actividades.splice(indice, 1);
      return true;
    }
  };
  return repositorio;
}

export interface RepositorioFavoritasEnMemoria extends RepositorioFavoritas {
  fallar: boolean;
  obtenerConjunto(usuarioId: number): Set<number>;
}

export function crearRepositorioFavoritasEnMemoria(
  iniciales: Array<{ usuarioId: number; plantillaId: number }> = []
): RepositorioFavoritasEnMemoria {
  const porUsuario = new Map<number, Set<number>>();

  for (const item of iniciales) {
    const conjunto = porUsuario.get(item.usuarioId) ?? new Set<number>();
    conjunto.add(item.plantillaId);
    porUsuario.set(item.usuarioId, conjunto);
  }

  const repositorio: RepositorioFavoritasEnMemoria = {
    fallar: false,

    obtenerConjunto(usuarioId) {
      return new Set(porUsuario.get(usuarioId) ?? []);
    },

    async listarIdsPorUsuario(usuarioId) {
      if (repositorio.fallar) {
        throw new Error('Error simulado en base de datos');
      }
      return Array.from(porUsuario.get(usuarioId) ?? []).sort((a, b) => a - b);
    },

    async agregar(usuarioId, plantillaId) {
      if (repositorio.fallar) {
        throw new Error('Error simulado en base de datos');
      }
      const conjunto = porUsuario.get(usuarioId) ?? new Set<number>();
      conjunto.add(plantillaId);
      porUsuario.set(usuarioId, conjunto);
    },

    async quitar(usuarioId, plantillaId) {
      if (repositorio.fallar) {
        throw new Error('Error simulado en base de datos');
      }
      porUsuario.get(usuarioId)?.delete(plantillaId);
    }
  };

  return repositorio;
}

export interface RepositorioCompartidasEnMemoria extends RepositorioCompartidas {
  enlaces: Map<number, string>;
  consultasPorHash: number;
  fallar: boolean;
}

export function crearRepositorioCompartidasEnMemoria(
  actividadesRepo: RepositorioActividadesEnMemoria
): RepositorioCompartidasEnMemoria {
  const enlaces = new Map<number, string>();

  function buscarActividadPorHash(codigoHash: string): ActividadCompleta | null {
    for (const [actividadId, hashGuardado] of enlaces.entries()) {
      if (hashGuardado === codigoHash) {
        const actividad = actividadesRepo.actividades.find((item) => item.id === actividadId);
        if (!actividad) {
          enlaces.delete(actividadId);
          return null;
        }
        return actividad;
      }
    }
    return null;
  }

  const repositorio: RepositorioCompartidasEnMemoria = {
    enlaces,
    consultasPorHash: 0,
    fallar: false,

    async guardarEnlace(actividadId, codigoHash) {
      if (repositorio.fallar) {
        throw new Error('Error simulado en base de datos');
      }
      enlaces.set(actividadId, codigoHash);
    },

    async eliminarPorActividad(actividadId) {
      if (repositorio.fallar) {
        throw new Error('Error simulado en base de datos');
      }
      enlaces.delete(actividadId);
    },

    async tieneEnlace(actividadId) {
      if (repositorio.fallar) {
        throw new Error('Error simulado en base de datos');
      }
      if (!enlaces.has(actividadId)) {
        return false;
      }
      const existeActividad = actividadesRepo.actividades.some((item) => item.id === actividadId);
      if (!existeActividad) {
        enlaces.delete(actividadId);
        return false;
      }
      return true;
    },

    async buscarPublicaPorHash(codigoHash) {
      repositorio.consultasPorHash += 1;
      if (repositorio.fallar) {
        throw new Error('Error simulado en base de datos');
      }
      const actividad = buscarActividadPorHash(codigoHash);
      if (!actividad) {
        return null;
      }
      return {
        name: actividad.name,
        elements: structuredClone(actividad.elements)
      };
    },

    async buscarParaCopiaPorHash(codigoHash) {
      repositorio.consultasPorHash += 1;
      if (repositorio.fallar) {
        throw new Error('Error simulado en base de datos');
      }
      const actividad = buscarActividadPorHash(codigoHash);
      if (!actividad) {
        return null;
      }
      return {
        name: actividad.name,
        elements: structuredClone(actividad.elements),
        preview_img: actividad.preview_img,
        template_id: actividad.template_id,
        category: actividad.category,
        thumbnail_url: actividad.thumbnail_url
      };
    }
  };

  return repositorio;
}

export interface RepositorioProyectosEnMemoria extends RepositorioProyectos {
  proyectos: Proyecto[];
  fallarAlListar: boolean;
}

export function crearRepositorioProyectosEnMemoria(
  iniciales: Proyecto[] = []
): RepositorioProyectosEnMemoria {
  const proyectos = iniciales.map((proyecto) => ({ ...proyecto }));
  let siguienteId = proyectos.reduce((maximo, p) => Math.max(maximo, p.id), 0) + 1;

  const repositorio: RepositorioProyectosEnMemoria = {
    proyectos,
    fallarAlListar: false,

    async crear(datos) {
      const nuevo: Proyecto = {
        id: siguienteId,
        user_id: datos.usuarioId,
        name: datos.nombre,
        width: datos.ancho,
        height: datos.alto,
        elements: datos.elementos,
        thumbnail_url: datos.urlMiniatura,
        created_at: new Date()
      };
      siguienteId += 1;
      proyectos.push(nuevo);
      return { id: nuevo.id, name: nuevo.name };
    },

    async listarPorUsuario(usuarioId) {
      if (repositorio.fallarAlListar) {
        throw new Error('Error simulado en base de datos');
      }
      return proyectos
        .filter((proyecto) => proyecto.user_id === usuarioId)
        .sort((a, b) => {
          const fechaA = a.created_at ? new Date(a.created_at).getTime() : 0;
          const fechaB = b.created_at ? new Date(b.created_at).getTime() : 0;
          return fechaB - fechaA;
        });
    }
  };
  return repositorio;
}

export interface OpcionesServidorPrueba {
  configuracion?: Partial<ConfiguracionEntorno>;
  usuarios?: UsuarioConClave[];
  correoConfigurado?: boolean;
  plantillas?: Plantilla[];
  favoritas?: Array<{ usuarioId: number; plantillaId: number }>;
  actividades?: ActividadCompleta[];
  proyectos?: Proyecto[];
  funcionFetchImagenes?: FuncionFetch;
  funcionFetchPictogramas?: FuncionFetch;
  opcionesProveedorPictogramas?: Partial<Omit<OpcionesProveedorArasaac, 'registro' | 'funcionFetch'>>;
  generarCodigoCompartido?: () => string;
  salidaRegistro?: SalidaRegistro;
  verificarGoogle?: VerificadorGoogle;
}

export interface ContextoServidorPrueba {
  urlBase: string;
  cerrar(): Promise<void>;
  cuentasRepo: RepositorioCuentasEnMemoria;
  correo: ServicioCorreoFalso;
  plantillasRepo: RepositorioPlantillasEnMemoria;
  favoritasRepo: RepositorioFavoritasEnMemoria;
  actividadesRepo: RepositorioActividadesEnMemoria;
  compartidasRepo: RepositorioCompartidasEnMemoria;
  proyectosRepo: RepositorioProyectosEnMemoria;
}

export async function iniciarServidorPrueba(
  opciones: OpcionesServidorPrueba = {}
): Promise<ContextoServidorPrueba> {
  const configuracion = crearConfiguracionPrueba(opciones.configuracion);
  const registro = crearRegistro(configuracion.nivelRegistro, opciones.salidaRegistro);

  const cuentasRepo = crearRepositorioCuentasEnMemoria(opciones.usuarios);
  const correo = crearServicioCorreoFalso(opciones.correoConfigurado ?? true);
  const favoritasRepo = crearRepositorioFavoritasEnMemoria(opciones.favoritas);
  const plantillasRepo = crearRepositorioPlantillasEnMemoria(opciones.plantillas, (usuarioId) =>
    favoritasRepo.obtenerConjunto(usuarioId)
  );
  const actividadesRepo = crearRepositorioActividadesEnMemoria(opciones.actividades);
  const compartidasRepo = crearRepositorioCompartidasEnMemoria(actividadesRepo);
  const proyectosRepo = crearRepositorioProyectosEnMemoria(opciones.proyectos);

  const proveedoresImagenes = crearProveedoresImagenes({
    clavePixabay: configuracion.clavePixabay,
    clavePexels: configuracion.clavePexels,
    registro,
    funcionFetch:
      opciones.funcionFetchImagenes ??
      (async () => new Response(JSON.stringify({ hits: [] }), { status: 200 }))
  });

  const proveedorPictogramas = crearProveedorArasaac({
    registro,
    funcionFetch:
      opciones.funcionFetchPictogramas ??
      (async () =>
        new Response(JSON.stringify([]), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        })),
    ...opciones.opcionesProveedorPictogramas
  });

  const app = crearApp({
    configuracion,
    registro,
    servicios: {
      cuentas: crearServicioCuentas({
        repositorio: cuentasRepo,
        correo,
        secretoJwt: configuracion.secretoJwt,
        urlFrontend: configuracion.urlFrontend,
        registro,
        verificarGoogle: opciones.verificarGoogle
      }),
      plantillas: crearServicioPlantillas({
        repositorio: plantillasRepo,
        registro
      }),
      favoritas: crearServicioFavoritas({
        repositorio: favoritasRepo,
        repositorioPlantillas: plantillasRepo,
        registro
      }),
      imagenes: crearServicioImagenes({
        proveedores: proveedoresImagenes,
        registro
      }),
      pictogramas: crearServicioPictogramas({
        proveedor: proveedorPictogramas,
        registro
      }),
      actividades: crearServicioActividades({
        repositorio: actividadesRepo,
        registro
      }),
      compartidas: crearServicioCompartidas({
        repositorio: compartidasRepo,
        repositorioActividades: actividadesRepo,
        registro,
        generarCodigo: opciones.generarCodigoCompartido
      }),
      proyectos: crearServicioProyectos({
        repositorio: proyectosRepo,
        registro
      })
    }
  });

  const servidor = await new Promise<Server>((resolver, rechazar) => {
    const instancia = app.listen(0, '127.0.0.1', () => resolver(instancia));
    instancia.on('error', rechazar);
  });

  const direccion = servidor.address() as AddressInfo;
  const urlBase = `http://127.0.0.1:${direccion.port}`;

  async function cerrar(): Promise<void> {
    await new Promise<void>((resolver) => {
      if (typeof servidor.closeAllConnections === 'function') {
        servidor.closeAllConnections();
      }
      servidor.close(() => resolver());
    });
  }

  return {
    urlBase,
    cerrar,
    cuentasRepo,
    correo,
    plantillasRepo,
    favoritasRepo,
    actividadesRepo,
    compartidasRepo,
    proyectosRepo
  };
}

export function firmarTokenPrueba(usuario: {
  id: number;
  email?: string;
  name?: string;
}): string {
  return jwt.sign(usuario, SECRETO_PRUEBA, { expiresIn: '1h' });
}
