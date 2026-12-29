import nodemailer from 'nodemailer';
import type { ConfiguracionSmtp } from '../../config/entorno';

export interface DatosCorreoRecuperacion {
  destinatario: string;
  enlace: string;
}

export interface ServicioCorreo {
  estaConfigurado(): boolean;
  enviarRecuperacion(datos: DatosCorreoRecuperacion): Promise<void>;
}

export function crearServicioCorreo(configuracion: ConfiguracionSmtp): ServicioCorreo {
  if (!configuracion || typeof configuracion !== 'object') {
    throw new Error('La configuración SMTP es obligatoria.');
  }

  function estaConfigurado(): boolean {
    return Boolean(configuracion.host && configuracion.usuario && configuracion.contrasena);
  }

  return {
    estaConfigurado,

    async enviarRecuperacion(datos) {
      if (!estaConfigurado()) {
        throw new Error('El servidor de correo no está configurado.');
      }
      if (!datos.destinatario || !datos.enlace) {
        throw new Error('El destinatario y el enlace de recuperación son obligatorios.');
      }

      const transportador = nodemailer.createTransport({
        host: configuracion.host,
        port: configuracion.puerto,
        secure: configuracion.puerto === 465,
        auth: {
          user: configuracion.usuario,
          pass: configuracion.contrasena
        }
      });

      await transportador.sendMail({
        from: configuracion.usuario,
        to: datos.destinatario,
        subject: 'Recuperación de contraseña - DUA-Conecta',
        html: `<p>Haz clic aquí para restablecer tu contraseña:</p><a href="${datos.enlace}">${datos.enlace}</a><p>Este enlace expira en 1 hora.</p>`
      });
    }
  };
}
