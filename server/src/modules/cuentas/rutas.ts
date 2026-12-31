import { Router } from 'express';
import type { RequestHandler } from 'express';
import type { SolicitudAutenticada } from '../../shared/middlewares/autenticacion';
import type { Limitadores } from '../../shared/middlewares/limites';
import type { ServicioCuentas } from './servicio';

export interface DependenciasRutasCuentas {
  servicio: ServicioCuentas;
  exigirAutenticacion: RequestHandler;
  limitadores: Limitadores;
}

export function crearRutasCuentas(dependencias: DependenciasRutasCuentas): Router {
  if (!dependencias.servicio || !dependencias.exigirAutenticacion || !dependencias.limitadores) {
    throw new Error('Las dependencias de las rutas de cuentas son obligatorias.');
  }

  const { servicio, exigirAutenticacion, limitadores } = dependencias;
  const enrutador = Router();

  enrutador.post('/auth/register', limitadores.autenticacion, async (req, res) => {
    const resultado = await servicio.registrar(req.body);
    res.status(201).json(resultado);
  });

  enrutador.post('/auth/login', limitadores.autenticacion, async (req, res) => {
    const resultado = await servicio.iniciarSesion(req.body);
    res.json(resultado);
  });

  enrutador.post('/auth/google', limitadores.autenticacion, async (req, res) => {
    const resultado = await servicio.entrarConGoogle(req.body);
    res.json(resultado);
  });

  enrutador.get('/auth/me', exigirAutenticacion, async (req, res) => {
    const usuarioId = (req as SolicitudAutenticada).usuario?.id ?? 0;
    const resultado = await servicio.obtenerPerfil(usuarioId);
    res.json(resultado);
  });

  enrutador.post('/auth/logout', (_req, res) => {
    res.json({ success: true });
  });

  enrutador.post('/auth/forgot-password', limitadores.recuperacionContrasena, async (req, res) => {
    const resultado = await servicio.solicitarRecuperacion(req.body);
    res.json(resultado);
  });

  enrutador.post('/auth/reset-password-confirm', limitadores.autenticacion, async (req, res) => {
    const resultado = await servicio.confirmarRecuperacion(req.body);
    res.json(resultado);
  });

  enrutador.post('/auth/change-password', exigirAutenticacion, async (req, res) => {
    const usuarioId = (req as SolicitudAutenticada).usuario?.id ?? 0;
    const resultado = await servicio.cambiarContrasena(usuarioId, req.body);
    res.json(resultado);
  });

  return enrutador;
}
