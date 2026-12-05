/**
 * Mensaje para el usuario a partir de un error del examen. Los errores que
 * lanza la base de datos (`42501` sin acceso, `P0002` no encontrado) ya vienen
 * en español; cualquier otro se cambia por un mensaje genérico.
 */
export function quizErrorMessage(err: unknown, fallback: string): string {
  if (err && typeof err === 'object') {
    const e = err as { code?: unknown; message?: unknown };
    if (
      (e.code === '42501' || e.code === 'P0002') &&
      typeof e.message === 'string' &&
      e.message
    ) {
      return e.message;
    }
    if (err instanceof Error && e.code === undefined && err.message) {
      // Errores del modo demo (ya escritos para el usuario).
      if (/examen|pregunta/i.test(err.message)) return err.message;
    }
  }
  return fallback;
}
