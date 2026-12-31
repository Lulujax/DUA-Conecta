import { OAuth2Client } from 'google-auth-library';

export interface IdentidadGoogle {
  idGoogle: string;
  correo: string;
  correoVerificado: boolean;
  nombre: string;
  dominioColegio?: string;
}

export type VerificadorGoogle = (credencial: string) => Promise<IdentidadGoogle>;

export function crearVerificadorGoogle(idCliente: string): VerificadorGoogle {
  if (typeof idCliente !== 'string' || idCliente.trim().length === 0) {
    throw new Error('El identificador de cliente de Google es obligatorio.');
  }
  const cliente = new OAuth2Client(idCliente);

  return async (credencial) => {
    const boleto = await cliente.verifyIdToken({ idToken: credencial, audience: idCliente });
    const datos = boleto.getPayload();
    if (!datos?.sub || !datos.email) {
      throw new Error('La identidad de Google llegó incompleta.');
    }
    return {
      idGoogle: datos.sub,
      correo: datos.email,
      correoVerificado: datos.email_verified === true,
      nombre: datos.name ?? '',
      dominioColegio: datos.hd
    };
  };
}
