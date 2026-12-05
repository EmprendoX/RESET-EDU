import type {
  LessonQuiz,
  LessonQuizInput,
  QuizAnswers,
  QuizAttemptResult,
  StudentQuiz,
} from '@/types/quiz';
import { env } from '@/config/env';
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase/client';
import { demoStorage } from '@/lib/utils/storage';
import { nowIso, randomDelay, uid } from '@/lib/utils/time';
import { progressRepo } from '@/lib/progress/progressRepo';
import { MOCK_QUIZZES } from '@/data/mockQuizzes';
import { gradeQuiz, toStudentQuiz } from '@/lib/quiz/gradeQuiz';
import {
  sbGetLastAttempt,
  sbGetQuizForAdmin,
  sbGetQuizForStudent,
  sbSaveQuiz,
  sbSubmitQuiz,
} from '@/lib/quiz/quizSupabase';

// ---------- Modo demo (localStorage) ----------
const QUIZZES_KEY = 'quizzes:v1';
const ATTEMPTS_KEY = 'quiz-attempts:v1';

type QuizMap = Record<string, LessonQuiz>;
type AttemptsMap = Record<string, QuizAttemptResult[]>;

function loadQuizzes(): QuizMap {
  return { ...MOCK_QUIZZES, ...demoStorage.get<QuizMap>(QUIZZES_KEY, {}) };
}

function loadAttempts(): AttemptsMap {
  return demoStorage.get<AttemptsMap>(ATTEMPTS_KEY, {});
}

function remoteClient() {
  const sb = getSupabase();
  return isSupabaseConfigured() && env.useSupabaseData && sb ? sb : null;
}

export const quizRepo = {
  /** Examen completo con respuestas (solo admin). */
  async getForAdmin(lessonId: string): Promise<LessonQuiz | null> {
    const sb = remoteClient();
    if (sb) return sbGetQuizForAdmin(sb, lessonId);
    await randomDelay(60, 140);
    return loadQuizzes()[lessonId] ?? null;
  },

  async save(
    courseId: string,
    lessonId: string,
    input: LessonQuizInput,
  ): Promise<void> {
    const sb = remoteClient();
    if (sb) {
      await sbSaveQuiz(sb, courseId, lessonId, input);
      return;
    }
    await randomDelay(80, 180);
    const map = loadQuizzes();
    map[lessonId] = { lesson_id: lessonId, course_id: courseId, ...input };
    demoStorage.set(QUIZZES_KEY, map);
  },

  /** Examen para el alumno, sin respuestas correctas. */
  async getForStudent(lessonId: string): Promise<StudentQuiz | null> {
    const sb = remoteClient();
    if (sb) return sbGetQuizForStudent(sb, lessonId);
    await randomDelay(80, 180);
    const quiz = loadQuizzes()[lessonId];
    return quiz ? toStudentQuiz(quiz) : null;
  },

  /**
   * Califica (en el servidor cuando hay base de datos), guarda el intento y,
   * si aprueba, marca la lección como completada.
   */
  async submit(args: {
    courseId: string;
    lessonId: string;
    answers: QuizAnswers;
  }): Promise<QuizAttemptResult> {
    const sb = remoteClient();
    if (sb) return sbSubmitQuiz(sb, args.lessonId, args.answers);

    await randomDelay(150, 300);
    const quiz = loadQuizzes()[args.lessonId];
    if (!quiz || quiz.questions.length === 0) {
      throw new Error('Este examen todavía no tiene preguntas.');
    }
    const graded = gradeQuiz(quiz, args.answers);
    const attempt: QuizAttemptResult = {
      attempt_id: uid('qa'),
      pass_percent: quiz.pass_percent,
      created_at: nowIso(),
      ...graded,
    };
    const attempts = loadAttempts();
    attempts[args.lessonId] = [attempt, ...(attempts[args.lessonId] ?? [])];
    demoStorage.set(ATTEMPTS_KEY, attempts);
    if (attempt.passed) {
      await progressRepo.markCompleted({
        courseId: args.courseId,
        lessonId: args.lessonId,
      });
    }
    return attempt;
  },

  /** Último intento del alumno en este examen (o null). */
  async getLastAttempt(lessonId: string): Promise<QuizAttemptResult | null> {
    const sb = remoteClient();
    if (sb) return sbGetLastAttempt(sb, lessonId);
    await randomDelay(40, 100);
    return loadAttempts()[lessonId]?.[0] ?? null;
  },
};
