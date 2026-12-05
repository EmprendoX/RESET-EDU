import { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CheckCircle2,
  ListChecks,
  RotateCcw,
  Send,
  XCircle,
} from 'lucide-react';
import type { Lesson } from '@/types/lesson';
import type {
  QuizAnswers,
  QuizAttemptResult,
  QuizQuestionResult,
  StudentQuiz,
  StudentQuizQuestion,
} from '@/types/quiz';
import { quizRepo } from '@/lib/quiz/quizRepo';
import { quizErrorMessage } from '@/lib/quiz/quizErrors';
import { queryKeys } from '@/hooks/queryKeys';
import { Button } from '@/components/ui/Button';
import { FileLoadingState } from '@/components/common/FileLoadingState';
import { FileErrorState } from '@/components/common/FileErrorState';
import { EmptyState } from '@/components/common/EmptyState';
import { cn } from '@/lib/utils/cn';

interface Props {
  lesson: Lesson;
}

const LETTERS = 'ABCDEF';

export function QuizLessonViewer({ lesson }: Props) {
  const quizQuery = useQuery({
    queryKey: queryKeys.quiz.student(lesson.id),
    queryFn: () => quizRepo.getForStudent(lesson.id),
    retry: 1,
  });
  const lastAttemptQuery = useQuery({
    queryKey: queryKeys.quiz.lastAttempt(lesson.id),
    queryFn: () => quizRepo.getLastAttempt(lesson.id),
    retry: 1,
  });

  if (quizQuery.isLoading) {
    return <FileLoadingState label="Cargando examen…" />;
  }
  if (quizQuery.isError) {
    return (
      <FileErrorState
        title="No pudimos cargar el examen"
        description={quizErrorMessage(
          quizQuery.error,
          'Revisa tu conexión e inténtalo de nuevo.',
        )}
        onRetry={() => void quizQuery.refetch()}
      />
    );
  }

  const quiz = quizQuery.data;
  if (!quiz || quiz.questions.length === 0) {
    return (
      <div className="flex h-full items-center justify-center p-6">
        <EmptyState
          title="Este examen todavía no tiene preguntas"
          description="El instructor lo está preparando. Puedes seguir con la siguiente lección."
        />
      </div>
    );
  }

  return (
    <QuizRunner
      key={lesson.id}
      lesson={lesson}
      quiz={quiz}
      lastAttempt={lastAttemptQuery.data ?? null}
    />
  );
}

function QuizRunner({
  lesson,
  quiz,
  lastAttempt,
}: {
  lesson: Lesson;
  quiz: StudentQuiz;
  lastAttempt: QuizAttemptResult | null;
}) {
  const qc = useQueryClient();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [answers, setAnswers] = useState<QuizAnswers>({});
  const [result, setResult] = useState<QuizAttemptResult | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const submitMutation = useMutation({
    mutationFn: (a: QuizAnswers) =>
      quizRepo.submit({
        courseId: lesson.course_id,
        lessonId: lesson.id,
        answers: a,
      }),
    onSuccess: (attempt) => {
      setResult(attempt);
      qc.setQueryData(queryKeys.quiz.lastAttempt(lesson.id), attempt);
      if (attempt.passed) {
        void qc.invalidateQueries({
          queryKey: queryKeys.progress.listByCourse(lesson.course_id),
        });
        void qc.invalidateQueries({
          queryKey: queryKeys.progress.byLesson(lesson.course_id, lesson.id),
        });
      }
    },
    onError: (err) => {
      console.error('[examen] No se pudo enviar', err);
      setSubmitError(
        quizErrorMessage(
          err,
          'No pudimos enviar tus respuestas. Revisa tu conexión e inténtalo de nuevo.',
        ),
      );
    },
  });

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [result]);

  const total = quiz.questions.length;
  const answered = quiz.questions.filter((q) => answers[q.id]).length;
  const missing = total - answered;

  function choose(questionId: string, optionId: string) {
    if (result) return;
    setSubmitError(null);
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  }

  function submit() {
    if (missing > 0 || submitMutation.isPending) return;
    setSubmitError(null);
    submitMutation.mutate(answers);
  }

  function retry() {
    setAnswers({});
    setResult(null);
    setSubmitError(null);
  }

  const resultsById = new Map<string, QuizQuestionResult>(
    (result?.results ?? []).map((r) => [r.question_id, r]),
  );

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden bg-slate-50">
      <div
        ref={scrollRef}
        className="scrollbar-thin h-full overflow-y-auto"
      >
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6 md:px-8 md:py-10">
          <header className="flex flex-col gap-1">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              <ListChecks className="h-3.5 w-3.5" aria-hidden />
              Examen · {total} {total === 1 ? 'pregunta' : 'preguntas'}
            </p>
            <h2 className="text-balance text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
              {lesson.title}
            </h2>
            {lesson.description ? (
              <p className="text-balance text-sm text-slate-600 md:text-base">
                {lesson.description}
              </p>
            ) : null}
            <p className="text-sm text-slate-500">
              Para aprobar necesitas {quiz.pass_percent}% de respuestas
              correctas. Puedes intentarlo las veces que quieras.
            </p>
          </header>

          {result ? (
            <ResultCard result={result} onRetry={retry} />
          ) : lastAttempt ? (
            <LastAttemptBanner attempt={lastAttempt} />
          ) : null}

          <ol className="flex flex-col gap-4">
            {quiz.questions.map((q, idx) => (
              <QuestionCard
                key={q.id}
                index={idx}
                question={q}
                selected={answers[q.id]}
                onChoose={(optionId) => choose(q.id, optionId)}
                result={resultsById.get(q.id)}
                locked={Boolean(result) || submitMutation.isPending}
              />
            ))}
          </ol>

          {result ? (
            <div className="flex justify-center pb-6">
              <Button
                variant="outline"
                leftIcon={<RotateCcw className="h-4 w-4" />}
                onClick={retry}
              >
                Intentar de nuevo
              </Button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 pb-6">
              {submitError ? (
                <p role="alert" className="text-center text-sm text-rose-600">
                  {submitError}
                </p>
              ) : null}
              <Button
                size="lg"
                onClick={submit}
                disabled={missing > 0}
                loading={submitMutation.isPending}
                leftIcon={<Send className="h-4 w-4" />}
              >
                Enviar respuestas
              </Button>
              <p className="text-xs text-slate-500" aria-live="polite">
                {missing > 0
                  ? `Contestaste ${answered} de ${total}. Responde todas para enviar.`
                  : 'Listo, ya puedes enviar tus respuestas.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ResultCard({
  result,
  onRetry,
}: {
  result: QuizAttemptResult;
  onRetry: () => void;
}) {
  return (
    <section
      role="status"
      className={cn(
        'rounded-2xl border p-5 shadow-sm',
        result.passed
          ? 'border-emerald-200 bg-emerald-50'
          : 'border-amber-200 bg-amber-50',
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p
            className={cn(
              'text-lg font-bold',
              result.passed ? 'text-emerald-800' : 'text-amber-900',
            )}
          >
            {result.passed ? '¡Aprobaste!' : 'Todavía no apruebas'}
          </p>
          <p className="mt-1 text-sm text-slate-700">
            {result.score} de {result.total} correctas.{' '}
            {result.passed
              ? 'La lección quedó marcada como completada.'
              : `Necesitas ${result.pass_percent}% para aprobar. Revisa tus respuestas e inténtalo otra vez.`}
          </p>
        </div>
        <p
          className={cn(
            'text-4xl font-extrabold tabular-nums',
            result.passed ? 'text-emerald-700' : 'text-amber-700',
          )}
        >
          {result.percent}%
        </p>
      </div>
      {!result.passed ? (
        <div className="mt-4">
          <Button
            size="sm"
            variant="secondary"
            leftIcon={<RotateCcw className="h-4 w-4" />}
            onClick={onRetry}
          >
            Intentar de nuevo
          </Button>
        </div>
      ) : null}
    </section>
  );
}

function LastAttemptBanner({ attempt }: { attempt: QuizAttemptResult }) {
  return (
    <p
      className={cn(
        'rounded-xl border px-4 py-3 text-sm',
        attempt.passed
          ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
          : 'border-slate-200 bg-white text-slate-700',
      )}
    >
      {attempt.passed
        ? `Ya aprobaste este examen (tu último resultado: ${attempt.percent}%). Puedes repetirlo para practicar.`
        : `Tu último resultado fue ${attempt.percent}%. ¡Inténtalo de nuevo!`}
    </p>
  );
}

function QuestionCard({
  index,
  question,
  selected,
  onChoose,
  result,
  locked,
}: {
  index: number;
  question: StudentQuizQuestion;
  selected: string | undefined;
  onChoose: (optionId: string) => void;
  result: QuizQuestionResult | undefined;
  locked: boolean;
}) {
  const name = `quiz-q-${question.id}`;
  return (
    <li
      className={cn(
        'rounded-2xl border bg-white p-4 shadow-sm md:p-5',
        result
          ? result.is_correct
            ? 'border-emerald-200'
            : 'border-rose-200'
          : 'border-slate-200',
      )}
    >
      <fieldset>
        <legend className="flex w-full items-start justify-between gap-3">
          <span className="text-base font-semibold leading-snug text-slate-900">
            <span className="mr-1 text-slate-400">{index + 1}.</span>
            {question.text}
          </span>
          {result ? (
            result.is_correct ? (
              <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" aria-hidden />
                Correcta
              </span>
            ) : (
              <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-rose-700">
                <XCircle className="h-4 w-4" aria-hidden />
                Incorrecta
              </span>
            )
          ) : null}
        </legend>

        <div className="mt-3 flex flex-col gap-2">
          {question.options.map((opt, i) => {
            const isSelected = selected === opt.id;
            const isRight = result?.correct_option_id === opt.id;
            const isWrongPick = Boolean(result) && isSelected && !result?.is_correct;
            return (
              <label
                key={opt.id}
                className={cn(
                  'flex cursor-pointer items-start gap-3 rounded-xl border px-3 py-2.5 text-sm transition',
                  locked ? 'cursor-default' : 'hover:border-brand-300 hover:bg-brand-50/40',
                  isSelected && !result
                    ? 'border-brand-400 bg-brand-50 ring-1 ring-brand-300'
                    : 'border-slate-200',
                  result && isRight ? 'border-emerald-300 bg-emerald-50' : '',
                  isWrongPick ? 'border-rose-300 bg-rose-50' : '',
                  result && result.is_correct && isSelected
                    ? 'border-emerald-300 bg-emerald-50'
                    : '',
                )}
              >
                <input
                  type="radio"
                  name={name}
                  value={opt.id}
                  checked={isSelected}
                  disabled={locked}
                  onChange={() => onChoose(opt.id)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-brand-600"
                />
                <span className="flex-1 text-slate-800">
                  <span className="mr-1.5 font-semibold text-slate-400">
                    {LETTERS[i] ?? '•'})
                  </span>
                  {opt.text}
                </span>
                {result && isRight && !isSelected ? (
                  <span className="shrink-0 text-xs font-semibold text-emerald-700">
                    Respuesta correcta
                  </span>
                ) : null}
                {isWrongPick ? (
                  <span className="shrink-0 text-xs font-semibold text-rose-700">
                    Tu respuesta
                  </span>
                ) : null}
              </label>
            );
          })}
        </div>

        {result?.explanation ? (
          <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">
            <span className="font-semibold">Explicación: </span>
            {result.explanation}
          </p>
        ) : null}
      </fieldset>
    </li>
  );
}
