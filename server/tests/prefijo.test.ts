import { describe, expect, it } from 'bun:test';
import { quitarPrefijo } from '../src/shared/middlewares/prefijo';
import { iniciarServidorPrueba } from './ayudantes';

describe('dirección pública del servidor', () => {
  it('quita solo el prefijo completo', () => {
    expect(quitarPrefijo('/servidor/auth/login')).toBe('/auth/login');
    expect(quitarPrefijo('/servidor')).toBe('/');
    expect(quitarPrefijo('/servidor?a=1')).toBe('/?a=1');
    expect(quitarPrefijo('/servidores')).toBe('/servidores');
    expect(quitarPrefijo('/templates')).toBe('/templates');
    expect(() => quitarPrefijo('/a', 'malo')).toThrow();
  });

  it('atiende las rutas con y sin prefijo', async () => {
    const servidor = await iniciarServidorPrueba();
    try {
      expect((await fetch(`${servidor.urlBase}/servidor/health`)).status).toBe(200);
      expect((await fetch(`${servidor.urlBase}/servidor/templates`)).status).toBe(200);
      expect((await fetch(`${servidor.urlBase}/templates`)).status).toBe(200);
    } finally {
      await servidor.cerrar();
    }
  });
});
