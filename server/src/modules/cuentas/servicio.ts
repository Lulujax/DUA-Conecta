import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { ErrorHttp } from '../../shared/errores';
import type { Registro } from '../../shared/registro';
import {
  esContrasenaValida,
  esCorreoValido,
  esObjetoPlano,
  normalizarCorreo
} from '../../shared/validaciones';
import type { ServicioCorreo } from './correo';
import type { IdentidadGoogle, VerificadorGoogle } from './google';
import type { RepositorioCuentas, UsuarioPublico } from './repositorio';

export interface DependenciasServicioCuentas {
  repositorio: RepositorioCuentas;
  correo: ServicioCorreo;
  secretoJwt: string;
  urlFrontend: string;
  registro: Registro;
  verificarGoogle?: VerificadorGoogle;
}

export type UsuarioSesion = UsuarioPublico & { hasPassword: boolean };

export interface RespuestaAutenticacion {
  success: true;
  user: UsuarioSesion;
  token: string;
}

export interface ServicioCuentas {
  registrar(cuerpo: unknown): Promise<RespuestaAutenticacion>;
  iniciarSesion(cuerpo: unknown): Promise<RespuestaAutenticacion>;
  obtenerPerfil(usuarioId: number): Promise<{ user: UsuarioSesion }>;
  entrarConGoogle(cuerpo: unknown): Promise<RespuestaAutenticacion>;
  solicitarRecuperacion(cuerpo: unknown): Promise<{ success: true }>;
  confirmarRecuperacion(cuerpo: unknown): Promise<{ success: true }>;
  cambiarContrasena(usuarioId: number, cuerpo: unknown): Promise<{ success: true }>;
}

const EXPIRACION_RECUPERACION_MS = 3600000;

function firmarToken(usuario: UsuarioPublico, secretoJwt: string): string {
  return jwt.sign(
    { id: usuario.id, email: usuario.email, name: usuario.name },
    secretoJwt,
    { expiresIn: '7d' }
  );
}

async function generarHashContrasena(contrasena: string): Promise<string> {
  const sal = await bcrypt.genSalt(10);
  return bcrypt.hash(contrasena, sal);
}

function lanzarErrorInterno(
  error: unknown,
  mensaje: string,
  operacion: string,
  registro: Registro
): never {
  if (error instanceof ErrorHttp) {
    throw error;
  }
  registro.error(`Fallo en ${operacion}`, {
    estado: 500,
    tipoError: error instanceof Error ? error.name : 'desconocido'
  });
  throw new ErrorHttp(500, mensaje);
}

function administraGoogleElCorreo(identidad: IdentidadGoogle, correo: string): boolean {
  return correo.endsWith('@gmail.com') || Boolean(identidad.dominioColegio);
}

function nombreDesdeGoogle(nombre: string): string {
  const limpio = nombre.trim().slice(0, 100).trim();
  return limpio.length >= 2 ? limpio : 'Docente';
}

async function obtenerCuentaGoogle(
  identidad: IdentidadGoogle,
  repositorio: RepositorioCuentas
): Promise<{ usuario: UsuarioPublico; hasPassword: boolean }> {
  const vinculada = await repositorio.buscarUsuarioPorGoogle(identidad.idGoogle);
  if (vinculada) {
    const { id, name, email } = vinculada;
    return { usuario: { id, name, email }, hasPassword: Boolean(vinculada.password_hash) };
  }

  const correo = normalizarCorreo(identidad.correo);
  const existente = await repositorio.buscarUsuarioPorCorreo(correo);
  if (!existente) {
    const creado = await repositorio.crearUsuarioGoogle({
      nombre: nombreDesdeGoogle(identidad.nombre),
      correo,
      idGoogle: identidad.idGoogle
    });
    return { usuario: creado, hasPassword: false };
  }

  if (existente.google_id || !administraGoogleElCorreo(identidad, correo)) {
    throw new ErrorHttp(409, 'Este correo ya tiene una cuenta. Entra con tu contraseña.');
  }

  await repositorio.vincularGoogle(existente.id, identidad.idGoogle);
  const { id, name, email } = existente;
  return { usuario: { id, name, email }, hasPassword: false };
}

export function crearServicioCuentas(dependencias: DependenciasServicioCuentas): ServicioCuentas {
  if (!dependencias.repositorio || !dependencias.correo || !dependencias.registro) {
    throw new Error('Las dependencias del servicio de cuentas son obligatorias.');
  }
  if (typeof dependencias.secretoJwt !== 'string' || dependencias.secretoJwt.length === 0) {
    throw new Error('El secreto JWT es obligatorio en el servicio de cuentas.');
  }
  if (typeof dependencias.urlFrontend !== 'string' || dependencias.urlFrontend.length === 0) {
    throw new Error('La URL del frontend es obligatoria en el servicio de cuentas.');
  }

  const { repositorio, correo, secretoJwt, urlFrontend, registro, verificarGoogle } = dependencias;

  return {
    async registrar(cuerpo) {
      if (!esObjetoPlano(cuerpo)) {
        throw new ErrorHttp(400, 'Faltan datos obligatorios');
      }

      const { name, email, password } = cuerpo;
      if (!name || !email || !password) {
        throw new ErrorHttp(400, 'Faltan datos obligatorios');
      }

      if (!esCorreoValido(email)) {
        throw new ErrorHttp(400, 'El correo electrónico no es válido.');
      }

      if (!esContrasenaValida(password)) {
        throw new ErrorHttp(400, 'La contraseña debe tener al menos 8 caracteres.');
      }

      if (typeof name !== 'string' || name.trim().length < 2 || name.length > 100) {
        throw new ErrorHttp(400, 'El nombre no es válido.');
      }

      const correoNormalizado = normalizarCorreo(email);

      try {
        const existente = await repositorio.buscarUsuarioPorCorreo(correoNormalizado);
        if (existente) {
          throw new ErrorHttp(409, 'El correo ya está registrado');
        }

        const hashContrasena = await generarHashContrasena(password);
        const usuario = await repositorio.crearUsuario({
          nombre: name,
          correo: correoNormalizado,
          hashContrasena
        });

        const token = firmarToken(usuario, secretoJwt);
        registro.info('Usuario registrado', { usuarioId: usuario.id, estado: 201 });
        return { success: true, user: { ...usuario, hasPassword: true }, token };
      } catch (error) {
        lanzarErrorInterno(error, 'Error al registrar usuario en DB', 'registro', registro);
      }
    },

    async iniciarSesion(cuerpo) {
      if (!esObjetoPlano(cuerpo)) {
        throw new ErrorHttp(400, 'Faltan credenciales');
      }

      const { email, password } = cuerpo;
      if (!email || !password || typeof email !== 'string' || typeof password !== 'string') {
        throw new ErrorHttp(400, 'Faltan credenciales');
      }

      const correoNormalizado = normalizarCorreo(email);
      if (correoNormalizado.length === 0) {
        throw new ErrorHttp(400, 'Faltan credenciales');
      }

      try {
        const usuario = await repositorio.buscarUsuarioPorCorreo(correoNormalizado);
        const valida = usuario?.password_hash
          ? await bcrypt.compare(password, usuario.password_hash)
          : false;

        if (!usuario || !valida) {
          throw new ErrorHttp(401, 'Correo o contraseña incorrectos');
        }

        const usuarioPublico: UsuarioPublico = {
          id: usuario.id,
          name: usuario.name,
          email: usuario.email
        };
        const token = firmarToken(usuarioPublico, secretoJwt);
        registro.info('Inicio de sesión exitoso', { usuarioId: usuario.id, estado: 200 });
        return { success: true, user: { ...usuarioPublico, hasPassword: true }, token };
      } catch (error) {
        lanzarErrorInterno(error, 'Error al iniciar sesión', 'inicio de sesión', registro);
      }
    },

    async obtenerPerfil(usuarioId) {
      if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
        throw new ErrorHttp(401, 'Token inválido o expirado. Vuelve a iniciar sesión.');
      }

      try {
        const usuario = await repositorio.buscarUsuarioPorId(usuarioId);
        if (!usuario) {
          throw new ErrorHttp(404, 'Usuario no encontrado');
        }
        return {
          user: {
            id: usuario.id,
            name: usuario.name,
            email: usuario.email,
            hasPassword: Boolean(usuario.password_hash)
          }
        };
      } catch (error) {
        lanzarErrorInterno(error, 'Error al obtener usuario', 'obtener perfil', registro);
      }
    },

    async entrarConGoogle(cuerpo) {
      if (!verificarGoogle) {
        throw new ErrorHttp(503, 'Entrar con Google no está disponible.');
      }
      if (!esObjetoPlano(cuerpo) || typeof cuerpo.credential !== 'string' || !cuerpo.credential) {
        throw new ErrorHttp(400, 'Falta la confirmación de Google.');
      }

      let identidad: IdentidadGoogle;
      try {
        identidad = await verificarGoogle(cuerpo.credential);
      } catch (error) {
        registro.warn('Google no confirmó la identidad', {
          tipoError: error instanceof Error ? error.name : 'desconocido'
        });
        throw new ErrorHttp(401, 'Google no pudo confirmar tu identidad. Inténtalo de nuevo.');
      }
      if (!identidad.correoVerificado || !esCorreoValido(identidad.correo)) {
        throw new ErrorHttp(401, 'Google no ha confirmado ese correo.');
      }

      try {
        const { usuario, hasPassword } = await obtenerCuentaGoogle(identidad, repositorio);
        const token = firmarToken(usuario, secretoJwt);
        registro.info('Inicio de sesión con Google', { usuarioId: usuario.id, estado: 200 });
        return { success: true, user: { ...usuario, hasPassword }, token };
      } catch (error) {
        lanzarErrorInterno(error, 'Error al entrar con Google', 'entrada con Google', registro);
      }
    },

    async solicitarRecuperacion(cuerpo) {
      if (!esObjetoPlano(cuerpo)) {
        throw new ErrorHttp(400, 'Falta el correo');
      }

      const { email } = cuerpo;
      if (!email || typeof email !== 'string') {
        throw new ErrorHttp(400, 'Falta el correo');
      }

      const correoNormalizado = normalizarCorreo(email);
      if (correoNormalizado.length === 0) {
        throw new ErrorHttp(400, 'Falta el correo');
      }

      if (!correo.estaConfigurado()) {
        throw new ErrorHttp(500, 'Servidor de correo no configurado.');
      }

      try {
        const usuario = await repositorio.buscarUsuarioPorCorreo(correoNormalizado);
        if (!usuario) {
          return { success: true };
        }

        const token = crypto.randomBytes(20).toString('hex');
        const expiraEn = new Date(Date.now() + EXPIRACION_RECUPERACION_MS);

        await repositorio.crearRecuperacion({
          correo: correoNormalizado,
          token,
          expiraEn
        });

        const enlace = `${urlFrontend}/reset-password?token=${token}&email=${encodeURIComponent(correoNormalizado)}`;
        await correo.enviarRecuperacion({
          destinatario: correoNormalizado,
          enlace
        });

        registro.info('Solicitud de recuperación procesada', { usuarioId: usuario.id, estado: 200 });
        return { success: true };
      } catch (error) {
        lanzarErrorInterno(
          error,
          'No se pudo procesar la recuperación.',
          'recuperación de contraseña',
          registro
        );
      }
    },

    async confirmarRecuperacion(cuerpo) {
      if (!esObjetoPlano(cuerpo)) {
        throw new ErrorHttp(400, 'Faltan datos obligatorios');
      }

      const { email, code, newPassword } = cuerpo;
      if (
        !email ||
        !code ||
        !newPassword ||
        typeof email !== 'string' ||
        typeof code !== 'string' ||
        typeof newPassword !== 'string'
      ) {
        throw new ErrorHttp(400, 'Faltan datos obligatorios');
      }

      if (!esContrasenaValida(newPassword)) {
        throw new ErrorHttp(400, 'La contraseña debe tener al menos 8 caracteres.');
      }

      const correoNormalizado = normalizarCorreo(email);
      if (correoNormalizado.length === 0) {
        throw new ErrorHttp(400, 'Faltan datos obligatorios');
      }

      try {
        const recuperacion = await repositorio.buscarRecuperacionActiva(correoNormalizado, code);
        if (!recuperacion) {
          throw new ErrorHttp(400, 'El enlace ha caducado o es inválido.');
        }

        const usuario = await repositorio.buscarUsuarioPorCorreo(correoNormalizado);
        if (!usuario) {
          throw new ErrorHttp(404, 'Usuario no encontrado');
        }

        const mismaContrasena = usuario.password_hash
          ? await bcrypt.compare(newPassword, usuario.password_hash)
          : false;
        if (mismaContrasena) {
          throw new ErrorHttp(400, 'La nueva contraseña no puede ser igual a la anterior.');
        }

        const hashContrasena = await generarHashContrasena(newPassword);
        await repositorio.actualizarContrasena(usuario.id, hashContrasena);
        await repositorio.marcarRecuperacionUsada(recuperacion.id);

        registro.info('Contraseña restablecida', { usuarioId: usuario.id, estado: 200 });
        return { success: true };
      } catch (error) {
        lanzarErrorInterno(
          error,
          'Error al restablecer la contraseña.',
          'confirmar recuperación',
          registro
        );
      }
    },

    async cambiarContrasena(usuarioId, cuerpo) {
      if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
        throw new ErrorHttp(401, 'Token inválido o expirado. Vuelve a iniciar sesión.');
      }

      if (!esObjetoPlano(cuerpo)) {
        throw new ErrorHttp(400, 'Faltan datos obligatorios');
      }

      const { currentPassword, newPassword } = cuerpo;
      if (
        !currentPassword ||
        !newPassword ||
        typeof currentPassword !== 'string' ||
        typeof newPassword !== 'string'
      ) {
        throw new ErrorHttp(400, 'Faltan datos obligatorios');
      }

      if (!esContrasenaValida(newPassword)) {
        throw new ErrorHttp(400, 'La contraseña debe tener al menos 8 caracteres.');
      }

      try {
        const usuario = await repositorio.buscarUsuarioPorId(usuarioId);
        if (!usuario) {
          throw new ErrorHttp(404, 'Usuario no encontrado');
        }

        if (!usuario.password_hash) {
          throw new ErrorHttp(400, 'Tu cuenta entra con Google y no tiene contraseña.');
        }

        const actualValida = await bcrypt.compare(currentPassword, usuario.password_hash);
        if (!actualValida) {
          throw new ErrorHttp(400, 'La contraseña actual es incorrecta.', 'incorrecta');
        }

        const mismaContrasena = await bcrypt.compare(newPassword, usuario.password_hash);
        if (mismaContrasena) {
          throw new ErrorHttp(400, 'La nueva contraseña no puede ser igual a la anterior.', 'misma');
        }

        const hashContrasena = await generarHashContrasena(newPassword);
        await repositorio.actualizarContrasena(usuario.id, hashContrasena);

        registro.info('Contraseña actualizada', { usuarioId: usuario.id, estado: 200 });
        return { success: true };
      } catch (error) {
        lanzarErrorInterno(error, 'Error al cambiar la contraseña.', 'cambio de contraseña', registro);
      }
    }
  };
}
