import type {
  LessonQuiz,
  QuizAnswers,
  QuizQuestionResult,
  StudentQuiz,
} from '@/types/quiz';

/**
 * Califica un examen. Misma regla que `submit_lesson_quiz` en la base de datos
 * (se usa en modo demo y en pruebas): porcentaje redondeado y aprobado si
 * llega al mínimo.
 */
export function gradeQuiz(
  quiz: Pick<LessonQuiz, 'questions' | 'pass_percent' | 'show_correct_answers'>,
  answers: QuizAnswers,
): {
  score: number;
  total: number;
  percent: number;
  passed: boolean;
  results: QuizQuestionResult[];
} {
  const results: QuizQuestionResult[] = quiz.questions.map((q) => {
    const selected = answers[q.id];
    const isCorrect = selected !== undefined && selected === q.correct_option_id;
    const explanation = q.explanation?.trim();
    return {
      question_id: q.id,
      ...(selected !== undefined ? { selected_option_id: selected } : {}),
      is_correct: isCorrect,
      ...(quiz.show_correct_answers
        ? {
            correct_option_id: q.correct_option_id,
            ...(explanation ? { explanation } : {}),
          }
        : {}),
    };
  });
  const total = results.length;
  const score = results.filter((r) => r.is_correct).length;
  const percent = total === 0 ? 0 : Math.round((score * 100) / total);
  return {
    score,
    total,
    percent,
    passed: total > 0 && percent >= quiz.pass_percent,
    results,
  };
}

/** Versión para el alumno: quita la respuesta correcta y la explicación. */
export function toStudentQuiz(quiz: LessonQuiz): StudentQuiz {
  return {
    lesson_id: quiz.lesson_id,
    pass_percent: quiz.pass_percent,
    show_correct_answers: quiz.show_correct_answers,
    questions: quiz.questions.map((q) => ({
      id: q.id,
      text: q.text,
      options: q.options.map((o) => ({ id: o.id, text: o.text })),
    })),
  };
}
