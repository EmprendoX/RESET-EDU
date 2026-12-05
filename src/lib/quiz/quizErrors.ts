import { getI18n } from '@/i18n';

/**
 * Mensaje para el usuario a partir de un error del examen. La base de datos
 * manda sus avisos en español (`42501` sin acceso, `P0002` no encontrado);
 * aquí se dicen en el idioma de la página. Cualquier otro error se cambia por
 * el mensaje genérico (`fallback`).
 */
export function quizErrorMessage(err: unknown, fallback: string): string {
  const { t } = getI18n();
  const known: Record<string, string> = {
    'Inicia sesión para hacer el examen.': t.quiz.errors.signInRequired,
    'Examen no encontrado.': t.quiz.errors.notFound,
    'No tienes acceso a este examen.': t.quiz.errors.noAccess,
    'Este examen todavía no tiene preguntas.': t.quiz.noQuestionsTitle,
    'Esta lección se completa al aprobar el examen.':
      t.quiz.errors.completeByPassing,
  };

  if (err && typeof err === 'object') {
    const e = err as { code?: unknown; message?: unknown };
    const message = typeof e.message === 'string' ? e.message.trim() : '';
    if (message && known[message]) return known[message];
    if (e.code === '42501') return t.quiz.errors.noAccess;
    if (e.code === 'P0002') return t.quiz.errors.notFound;
  }
  return fallback;
}
