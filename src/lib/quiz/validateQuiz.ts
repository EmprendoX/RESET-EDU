import type { LessonQuizInput } from '@/types/quiz';

export const QUIZ_LIMITS = {
  maxQuestions: 100,
  minOptions: 2,
  maxOptions: 6,
  maxQuestionChars: 2000,
  maxOptionChars: 500,
  maxExplanationChars: 2000,
} as const;

export interface QuizValidationIssue {
  /** Índice de la pregunta (0-based) o null si es del examen en general. */
  questionIndex: number | null;
  message: string;
}

/**
 * Revisa un examen antes de guardarlo. Devuelve mensajes en lenguaje simple
 * (vacío = todo bien). Limpia espacios y quita opciones vacías al final.
 */
export function validateQuiz(input: LessonQuizInput): {
  issues: QuizValidationIssue[];
  cleaned: LessonQuizInput;
} {
  const issues: QuizValidationIssue[] = [];

  const pass = Math.round(Number(input.pass_percent));
  if (!Number.isFinite(pass) || pass < 1 || pass > 100) {
    issues.push({
      questionIndex: null,
      message: 'La calificación para aprobar debe ser un número entre 1 y 100.',
    });
  }

  if (input.questions.length === 0) {
    issues.push({
      questionIndex: null,
      message: 'Agrega al menos una pregunta.',
    });
  }
  if (input.questions.length > QUIZ_LIMITS.maxQuestions) {
    issues.push({
      questionIndex: null,
      message: `Un examen puede tener hasta ${QUIZ_LIMITS.maxQuestions} preguntas.`,
    });
  }

  const questions = input.questions.map((q, i) => {
    const n = i + 1;
    const text = q.text.trim();
    const explanation = q.explanation?.trim() ?? '';
    // Se ignoran opciones vacías (p. ej. la última que se agregó y no se usó),
    // salvo que sea la marcada como correcta.
    const options = q.options
      .map((o) => ({ id: o.id, text: o.text.trim() }))
      .filter((o) => o.text.length > 0 || o.id === q.correct_option_id);

    if (!text) {
      issues.push({ questionIndex: i, message: `Pregunta ${n}: escribe la pregunta.` });
    } else if (text.length > QUIZ_LIMITS.maxQuestionChars) {
      issues.push({ questionIndex: i, message: `Pregunta ${n}: el texto es demasiado largo.` });
    }

    const filled = options.filter((o) => o.text.length > 0);
    if (filled.length < QUIZ_LIMITS.minOptions) {
      issues.push({
        questionIndex: i,
        message: `Pregunta ${n}: necesita al menos ${QUIZ_LIMITS.minOptions} opciones con texto.`,
      });
    }
    if (options.length > QUIZ_LIMITS.maxOptions) {
      issues.push({
        questionIndex: i,
        message: `Pregunta ${n}: máximo ${QUIZ_LIMITS.maxOptions} opciones.`,
      });
    }
    if (options.some((o) => o.text.length > QUIZ_LIMITS.maxOptionChars)) {
      issues.push({ questionIndex: i, message: `Pregunta ${n}: una opción es demasiado larga.` });
    }

    const correct = options.find((o) => o.id === q.correct_option_id);
    if (!correct) {
      issues.push({
        questionIndex: i,
        message: `Pregunta ${n}: marca cuál es la respuesta correcta.`,
      });
    } else if (!correct.text) {
      issues.push({
        questionIndex: i,
        message: `Pregunta ${n}: la respuesta correcta no tiene texto.`,
      });
    }

    const lower = filled.map((o) => o.text.toLowerCase());
    if (new Set(lower).size !== lower.length) {
      issues.push({ questionIndex: i, message: `Pregunta ${n}: hay dos opciones iguales.` });
    }

    if (explanation.length > QUIZ_LIMITS.maxExplanationChars) {
      issues.push({ questionIndex: i, message: `Pregunta ${n}: la explicación es demasiado larga.` });
    }

    return {
      id: q.id,
      text,
      options,
      correct_option_id: q.correct_option_id,
      ...(explanation ? { explanation } : {}),
    };
  });

  return {
    issues,
    cleaned: {
      pass_percent: Number.isFinite(pass) ? Math.min(100, Math.max(1, pass)) : 70,
      show_correct_answers: input.show_correct_answers,
      questions,
    },
  };
}
