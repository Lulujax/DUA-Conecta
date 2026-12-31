export function unaSolaVez(tarea: () => Promise<void>): () => Promise<void> {
  if (typeof tarea !== 'function') {
    throw new Error('La tarea de preparación es obligatoria.');
  }
  let pendiente: Promise<void> | null = null;
  return () => {
    pendiente ??= tarea().catch((error: unknown) => {
      pendiente = null;
      throw error;
    });
    return pendiente;
  };
}
