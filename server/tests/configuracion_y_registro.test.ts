import { describe, expect, test } from 'bun:test';
import { leerEntorno } from '../src/config/entorno';
import { crearRegistro, sanearDatos, type SalidaRegistro } from '../src/shared/registro';
import {
  esContrasenaValida,
  esCorreoValido,
  esIdValido,
  normalizarCorreo
} from '../src/shared/validaciones';

describe('Configuración de entorno', () => {
  const baseValida = {
    DATABASE_URL: 'postgresql://user:pass@localhost:5432/db',
    JWT_SECRET: 'secreto-super-seguro-de-25-chars'
  };

  test('lee valores válidos y aplica valores por defecto', () => {
    const config = leerEntorno(baseValida);
    expect(config.puerto).toBe(3000);
    expect(config.nivelRegistro).toBe('info');
    expect(config.urlFrontend).toBe('http://localhost:5173');
    expect(config.origenesAdicionales).toEqual([]);
    expect(config.smtp.puerto).toBe(587);
  });

  test('procesa ADDITIONAL_ORIGINS, LOG_LEVEL y PORT personalizados', () => {
    const config = leerEntorno({
      ...baseValida,
      PORT: '4050',
      LOG_LEVEL: 'DEBUG',
      ADDITIONAL_ORIGINS: ' https://uno.cl , , https://dos.cl '
    });
    expect(config.puerto).toBe(4050);
    expect(config.nivelRegistro).toBe('debug');
    expect(config.origenesAdicionales).toEqual(['https://uno.cl', 'https://dos.cl']);
  });

  test('acepta JWT_SECRET con exactamente 20 caracteres', () => {
    const config = leerEntorno({
      ...baseValida,
      JWT_SECRET: '12345678901234567890'
    });
    expect(config.secretoJwt.length).toBe(20);
  });

  test('lanza error si falta DATABASE_URL', () => {
    expect(() => leerEntorno({ JWT_SECRET: baseValida.JWT_SECRET })).toThrow('DATABASE_URL');
  });

  test('lanza error si JWT_SECRET falta, es corto o es el valor viejo', () => {
    expect(() => leerEntorno({ DATABASE_URL: baseValida.DATABASE_URL })).toThrow('JWT_SECRET');
    expect(() =>
      leerEntorno({ DATABASE_URL: baseValida.DATABASE_URL, JWT_SECRET: 'muy-corto' })
    ).toThrow('JWT_SECRET');
    expect(() =>
      leerEntorno({
        DATABASE_URL: baseValida.DATABASE_URL,
        JWT_SECRET: 'CLAVE_SECRETA_DE_FALLBACK'
      })
    ).toThrow('JWT_SECRET');
  });

  test('lanza error con LOG_LEVEL o PORT inválidos', () => {
    expect(() => leerEntorno({ ...baseValida, LOG_LEVEL: 'verbose' })).toThrow('LOG_LEVEL');
    expect(() => leerEntorno({ ...baseValida, PORT: '99999' })).toThrow('PORT');
  });
});

describe('Saneamiento y registro', () => {
  test('sanearDatos oculta todos los campos sensibles incluso anidados', () => {
    const saneado = sanearDatos({
      usuarioId: 7,
      estado: 200,
      email: 'ana@ejemplo.cl',
      correo: 'ana@ejemplo.cl',
      password: 'secreta',
      newPassword: 'nueva',
      currentPassword: 'vieja',
      token: 'jwt-123',
      code: 'abc-999',
      authorization: 'Bearer xyz',
      name: 'Ana',
      nombre: 'Ana Pérez',
      anidado: {
        Email: 'mayus@ejemplo.cl',
        Authorization: 'Bearer abc',
        id: 12
      },
      lista: [{ password: 'p1', estado: 'ok' }]
    });

    expect(saneado.usuarioId).toBe(7);
    expect(saneado.estado).toBe(200);
    expect(saneado.email).toBe('[oculto]');
    expect(saneado.correo).toBe('[oculto]');
    expect(saneado.password).toBe('[oculto]');
    expect(saneado.newPassword).toBe('[oculto]');
    expect(saneado.currentPassword).toBe('[oculto]');
    expect(saneado.token).toBe('[oculto]');
    expect(saneado.code).toBe('[oculto]');
    expect(saneado.authorization).toBe('[oculto]');
    expect(saneado.name).toBe('[oculto]');
    expect(saneado.nombre).toBe('[oculto]');
    expect(saneado.anidado).toEqual({
      Email: '[oculto]',
      Authorization: '[oculto]',
      id: 12
    });
    expect(saneado.lista).toEqual([{ password: '[oculto]', estado: 'ok' }]);
  });

  test('crearRegistro respeta el nivel configurado y nunca expone datos sensibles', () => {
    const lineas: string[] = [];
    const salida: SalidaRegistro = {
      debug: (linea) => lineas.push(linea),
      info: (linea) => lineas.push(linea),
      warn: (linea) => lineas.push(linea),
      error: (linea) => lineas.push(linea)
    };

    const registroWarn = crearRegistro('warn', salida);
    registroWarn.debug('ignorado');
    registroWarn.info('ignorado');
    registroWarn.warn('aviso', { usuarioId: 4, token: 'secreto-real' });
    registroWarn.error('fallo', { estado: 500 });

    expect(lineas.length).toBe(2);
    expect(lineas[0]).toContain('[oculto]');
    expect(lineas[0]).not.toContain('secreto-real');

    const registroSilencioso = crearRegistro('silent', salida);
    registroSilencioso.error('no debe salir');
    expect(lineas.length).toBe(2);
  });
});

describe('Validaciones compartidas', () => {
  test('normaliza y valida correos correctamente', () => {
    expect(normalizarCorreo('  Ana@Ejemplo.COM  ')).toBe('ana@ejemplo.com');
    expect(esCorreoValido('docente@escuela.cl')).toBe(true);
    expect(esCorreoValido('no-es-correo')).toBe(false);
    expect(esCorreoValido(123)).toBe(false);
  });

  test('valida longitud mínima y límite de 72 bytes en contraseñas', () => {
    expect(esContrasenaValida('1234567')).toBe(false);
    expect(esContrasenaValida('12345678')).toBe(true);
    expect(esContrasenaValida('a'.repeat(72))).toBe(true);
    expect(esContrasenaValida('a'.repeat(73))).toBe(false);
    expect(esContrasenaValida('ñ'.repeat(37))).toBe(false);
    expect(esContrasenaValida(12345678)).toBe(false);
  });

  test('valida enteros positivos hasta 2147483647', () => {
    expect(esIdValido('1')).toBe(true);
    expect(esIdValido('2147483647')).toBe(true);
    expect(esIdValido('2147483648')).toBe(false);
    expect(esIdValido('0')).toBe(false);
    expect(esIdValido('-1')).toBe(false);
    expect(esIdValido('abc')).toBe(false);
    expect(esIdValido('1.5')).toBe(false);
  });
});
