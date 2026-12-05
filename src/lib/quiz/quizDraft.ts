import type { LessonQuizInput, QuizQuestion } from '@/types/quiz';
import { uid } from '@/lib/utils/time';

/** Pregunta nueva en blanco con dos opciones. */
export function newQuizQuestion(): QuizQuestion {
  return {
    id: uid('q'),
    text: '',
    options: [
      { id: uid('o'), text: '' },
      { id: uid('o'), text: '' },
    ],
    correct_option_id: '',
  };
}

/** Examen nuevo: aprobar con 70%, mostrar respuestas, una pregunta vacía. */
export function emptyQuizInput(): LessonQuizInput {
  return {
    pass_percent: 70,
    show_correct_answers: true,
    questions: [newQuizQuestion()],
  };
}
