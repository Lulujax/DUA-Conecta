export class ErrorHttp extends Error {
  readonly estado: number;
  readonly codigo?: string;

  constructor(estado: number, mensaje: string, codigo?: string) {
    if (!Number.isInteger(estado) || estado < 400 || estado > 599) {
      throw new Error('El estado HTTP de ErrorHttp debe ser un entero entre 400 y 599.');
    }
    if (typeof mensaje !== 'string' || mensaje.trim().length === 0) {
      throw new Error('El mensaje de ErrorHttp es obligatorio.');
    }
    super(mensaje);
    this.name = 'ErrorHttp';
    this.estado = estado;
    this.codigo = codigo;
  }
}
