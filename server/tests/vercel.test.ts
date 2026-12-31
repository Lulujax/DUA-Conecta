import { describe, expect, it } from 'bun:test';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import { limpiarUrlBaseDatos } from '../src/db/conexion';
import { limitarVistasPrevias } from '../src/modules/actividades/servicio';
import { crearAlmacenLimites, type RepositorioLimites } from '../src/shared/middlewares/almacenLimites';
import { unaSolaVez } from '../src/shared/preparacion';

describe('preparación de la base', () => {
  it('corre una sola vez y reintenta si falló', async () => {
    let veces = 0;
    const preparar = unaSolaVez(async () => {
      veces += 1;
      if (veces === 1) throw new Error('sin base');
    });
    await expect(preparar()).rejects.toThrow('sin base');
    await Promise.all([preparar(), preparar()]);
    await preparar();
    expect(veces).toBe(2);
  });
});

describe('límite de intentos en la base', () => {
  it('bloquea al pasar el máximo sin guardar la dirección de red', async () => {
    const claves: string[] = [];
    const totales = new Map<string, number>();
    const repositorio: RepositorioLimites = {
      async sumar(clave, ventanaMs) {
        claves.push(clave);
        const total = (totales.get(clave) ?? 0) + 1;
        totales.set(clave, total);
        return { total, reiniciaEn: new Date(Date.now() + ventanaMs) };
      },
      async restar() {},
      async borrar() {}
    };
    const app = express();
    app.use(rateLimit({ windowMs: 60000, limit: 2, store: crearAlmacenLimites(repositorio, 'prueba') }));
    app.get('/', (_req, res) => void res.json({ ok: true }));
    const servidor = app.listen(0, '127.0.0.1');
    await new Promise((resolver) => servidor.once('listening', resolver));
    const { port } = servidor.address() as { port: number };
    const estados: number[] = [];
    for (let intento = 0; intento < 3; intento += 1) {
      estados.push((await fetch(`http://127.0.0.1:${port}/`)).status);
    }
    servidor.close();
    expect(estados).toEqual([200, 200, 429]);
    expect(claves.every((clave) => /^[0-9a-f]{64}$/.test(clave))).toBe(true);
  });
});

describe('lista de actividades', () => {
  it('quita las miniaturas más viejas cuando pesa demasiado', () => {
    const lista = [{ preview_img: 'aaaa' }, { preview_img: null }, { preview_img: 'bbbb' }];
    expect(limitarVistasPrevias(lista, 4).map((a) => a.preview_img)).toEqual(['aaaa', null, null]);
    expect(limitarVistasPrevias([], 4)).toEqual([]);
    expect(() => limitarVistasPrevias(lista, -1)).toThrow();
  });
});

describe('dirección de la base', () => {
  it('quita channel_binding y conserva lo demás', () => {
    expect(limpiarUrlBaseDatos('postgres://a@h/db?sslmode=require&channel_binding=require')).toBe(
      'postgres://a@h/db?sslmode=require'
    );
    expect(limpiarUrlBaseDatos('postgres://a@h/db?channel_binding=require&sslmode=require')).toBe(
      'postgres://a@h/db?sslmode=require'
    );
    expect(limpiarUrlBaseDatos('postgres://a@h/db?channel_binding=require')).toBe('postgres://a@h/db');
    expect(() => limpiarUrlBaseDatos(' ')).toThrow();
  });
});
