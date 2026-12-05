import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  LessonQuiz,
  LessonQuizInput,
  QuizAnswers,
  QuizAttemptResult,
  QuizOption,
  QuizQuestion,
  QuizQuestionResult,
  StudentQuiz,
  StudentQuizQuestion,
} from '@/types/quiz';
import { getSessionUserId } from '@/lib/supabase/sessionUser';

function asRecord(v: unknown): Record<string, unknown> {
  return v && typeof v === 'object' ? (v as Record<string, unknown>) : {};
}

function asArray(v: unknown): unknown[] {
  return Array.isArray(v) ? v : [];
}

function mapOption(v: unknown): QuizOption {
  const r = asRecord(v);
  return { id: String(r.id ?? ''), text: String(r.text ?? '') };
}

function mapAdminQuestion(v: unknown): QuizQuestion {
  const r = asRecord(v);
  const explanation =
    typeof r.explanation === 'string' && r.explanation.trim()
      ? r.explanation
      : undefined;
  return {
    id: String(r.id ?? ''),
    text: String(r.text ?? ''),
    options: asArray(r.options).map(mapOption),
    correct_option_id: String(r.correct_option_id ?? ''),
    ...(explanation ? { explanation } : {}),
  };
}

function mapStudentQuestion(v: unknown): StudentQuizQuestion {
  const r = asRecord(v);
  return {
    id: String(r.id ?? ''),
    text: String(r.text ?? ''),
    options: asArray(r.options).map(mapOption),
  };
}

function mapResult(v: unknown): QuizQuestionResult {
  const r = asRecord(v);
  return {
    question_id: String(r.question_id ?? ''),
    ...(r.selected_option_id != null
      ? { selected_option_id: String(r.selected_option_id) }
      : {}),
    is_correct: r.is_correct === true,
    ...(r.correct_option_id != null
      ? { correct_option_id: String(r.correct_option_id) }
      : {}),
    ...(typeof r.explanation === 'string' && r.explanation
      ? { explanation: r.explanation }
      : {}),
  };
}

export function mapAttempt(v: unknown): QuizAttemptResult {
  const r = asRecord(v);
  return {
    attempt_id: String(r.attempt_id ?? r.id ?? ''),
    score: Number(r.score ?? 0),
    total: Number(r.total ?? 0),
    percent: Number(r.percent ?? 0),
    passed: r.passed === true,
    pass_percent: Number(r.pass_percent ?? 0),
    results: asArray(r.results).map(mapResult),
    created_at: String(r.created_at ?? ''),
  };
}

export async function sbGetQuizForAdmin(
  sb: SupabaseClient,
  lessonId: string,
): Promise<LessonQuiz | null> {
  const { data, error } = await sb
    .from('lesson_quizzes')
    .select('lesson_id, course_id, pass_percent, show_correct_answers, questions')
    .eq('lesson_id', lessonId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const r = asRecord(data);
  return {
    lesson_id: String(r.lesson_id ?? lessonId),
    course_id: String(r.course_id ?? ''),
    pass_percent: Number(r.pass_percent ?? 70),
    show_correct_answers: r.show_correct_answers !== false,
    questions: asArray(r.questions).map(mapAdminQuestion),
  };
}

export async function sbSaveQuiz(
  sb: SupabaseClient,
  courseId: string,
  lessonId: string,
  input: LessonQuizInput,
): Promise<void> {
  const { error } = await sb.from('lesson_quizzes').upsert(
    {
      lesson_id: lessonId,
      course_id: courseId,
      pass_percent: input.pass_percent,
      show_correct_answers: input.show_correct_answers,
      questions: input.questions,
    },
    { onConflict: 'lesson_id' },
  );
  if (error) throw error;
}

export async function sbGetQuizForStudent(
  sb: SupabaseClient,
  lessonId: string,
): Promise<StudentQuiz | null> {
  const { data, error } = await sb.rpc('get_lesson_quiz', {
    p_lesson_id: lessonId,
  });
  if (error) throw error;
  if (!data) return null;
  const r = asRecord(data);
  return {
    lesson_id: String(r.lesson_id ?? lessonId),
    pass_percent: Number(r.pass_percent ?? 70),
    show_correct_answers: r.show_correct_answers !== false,
    questions: asArray(r.questions).map(mapStudentQuestion),
  };
}

export async function sbSubmitQuiz(
  sb: SupabaseClient,
  lessonId: string,
  answers: QuizAnswers,
): Promise<QuizAttemptResult> {
  const { data, error } = await sb.rpc('submit_lesson_quiz', {
    p_lesson_id: lessonId,
    p_answers: answers,
  });
  if (error) throw error;
  return mapAttempt(data);
}

export async function sbGetLastAttempt(
  sb: SupabaseClient,
  lessonId: string,
): Promise<QuizAttemptResult | null> {
  const userId = await getSessionUserId(sb);
  if (!userId) return null;
  const { data, error } = await sb
    .from('quiz_attempts')
    .select('id, score, total, percent, passed, pass_percent, results, created_at')
    .eq('user_id', userId)
    .eq('lesson_id', lessonId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data ? mapAttempt(data) : null;
}
