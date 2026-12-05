/** Examen de opción múltiple asociado a una lección con `file_type: 'quiz'`. */

export interface QuizOption {
  id: string;
  text: string;
}

/** Pregunta completa (solo admin: incluye la respuesta correcta). */
export interface QuizQuestion {
  id: string;
  text: string;
  options: QuizOption[];
  correct_option_id: string;
  /** Se muestra al alumno después de contestar (si el examen lo permite). */
  explanation?: string;
}

/** Examen completo, tal como lo edita el admin. */
export interface LessonQuiz {
  lesson_id: string;
  course_id: string;
  /** Porcentaje mínimo para aprobar (1–100). */
  pass_percent: number;
  /** Al terminar, mostrar la respuesta correcta y la explicación. */
  show_correct_answers: boolean;
  questions: QuizQuestion[];
}

export type LessonQuizInput = Pick<
  LessonQuiz,
  'pass_percent' | 'show_correct_answers' | 'questions'
>;

/** Pregunta como la ve el alumno: sin respuesta correcta. */
export interface StudentQuizQuestion {
  id: string;
  text: string;
  options: QuizOption[];
}

export interface StudentQuiz {
  lesson_id: string;
  pass_percent: number;
  show_correct_answers: boolean;
  questions: StudentQuizQuestion[];
}

/** Respuestas del alumno: id de pregunta → id de opción elegida. */
export type QuizAnswers = Record<string, string>;

export interface QuizQuestionResult {
  question_id: string;
  selected_option_id?: string;
  is_correct: boolean;
  /** Solo viene si el examen muestra respuestas correctas. */
  correct_option_id?: string;
  explanation?: string;
}

export interface QuizAttemptResult {
  attempt_id: string;
  score: number;
  total: number;
  percent: number;
  passed: boolean;
  pass_percent: number;
  results: QuizQuestionResult[];
  created_at: string;
}
