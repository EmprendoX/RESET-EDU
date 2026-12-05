import { ArrowDown, ArrowUp, Plus, Trash2, X } from 'lucide-react';
import type { LessonQuizInput, QuizQuestion } from '@/types/quiz';
import { newQuizQuestion } from '@/lib/quiz/quizDraft';
import type { QuizValidationIssue } from '@/lib/quiz/validateQuiz';
import { QUIZ_LIMITS } from '@/lib/quiz/validateQuiz';
import { uid } from '@/lib/utils/time';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils/cn';

const LETTERS = 'ABCDEF';

interface Props {
  value: LessonQuizInput;
  onChange: (next: LessonQuizInput) => void;
  issues: QuizValidationIssue[];
  disabled?: boolean;
}

/**
 * Editor de examen de opción múltiple. Es controlado: el panel de la lección
 * guarda el examen junto con la lección al pulsar «Guardar lección».
 */
export function QuizEditor({ value, onChange, issues, disabled }: Props) {
  const general = issues.filter((i) => i.questionIndex === null);

  function updateQuestion(index: number, patch: Partial<QuizQuestion>) {
    onChange({
      ...value,
      questions: value.questions.map((q, i) =>
        i === index ? { ...q, ...patch } : q,
      ),
    });
  }

  function moveQuestion(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= value.questions.length) return;
    const next = [...value.questions];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item!);
    onChange({ ...value, questions: next });
  }

  function removeQuestion(index: number) {
    const q = value.questions[index];
    const hasContent =
      Boolean(q?.text.trim()) || Boolean(q?.options.some((o) => o.text.trim()));
    if (
      hasContent &&
      !window.confirm(`¿Borrar la pregunta ${index + 1}? Esta acción no se puede deshacer.`)
    ) {
      return;
    }
    onChange({
      ...value,
      questions: value.questions.filter((_, i) => i !== index),
    });
  }

  function addQuestion() {
    onChange({ ...value, questions: [...value.questions, newQuizQuestion()] });
  }

  return (
    <div className="space-y-5 md:col-span-2">
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
        <p className="text-sm font-semibold text-emerald-900">
          Examen de opción múltiple
        </p>
        <p className="mt-1 text-xs text-emerald-900/80">
          Escribe cada pregunta, sus opciones y marca la respuesta correcta. El
          alumno no ve las respuestas hasta que envía el examen. Si aprueba, la
          lección cuenta como completada.
        </p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <label className="block text-xs font-medium text-slate-700">
            Calificación mínima para aprobar (%)
            <input
              type="number"
              min={1}
              max={100}
              disabled={disabled}
              value={Number.isFinite(value.pass_percent) ? value.pass_percent : ''}
              onChange={(e) =>
                onChange({
                  ...value,
                  pass_percent:
                    e.target.value === '' ? Number.NaN : Number(e.target.value),
                })
              }
              className="focus-ring mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
            />
          </label>
          <label className="flex items-start gap-2 self-end pb-2 text-sm text-slate-700">
            <input
              type="checkbox"
              className="mt-0.5"
              disabled={disabled}
              checked={value.show_correct_answers}
              onChange={(e) =>
                onChange({ ...value, show_correct_answers: e.target.checked })
              }
            />
            Al terminar, mostrar al alumno las respuestas correctas y la
            explicación
          </label>
        </div>
      </div>

      {general.length > 0 ? (
        <ul role="alert" className="space-y-1 text-sm text-rose-600">
          {general.map((g) => (
            <li key={g.message}>{g.message}</li>
          ))}
        </ul>
      ) : null}

      <ol className="space-y-4">
        {value.questions.map((q, index) => (
          <QuestionEditor
            key={q.id}
            index={index}
            total={value.questions.length}
            question={q}
            issues={issues.filter((i) => i.questionIndex === index)}
            disabled={disabled}
            onChange={(patch) => updateQuestion(index, patch)}
            onMove={(dir) => moveQuestion(index, dir)}
            onRemove={() => removeQuestion(index)}
          />
        ))}
      </ol>

      <Button
        type="button"
        variant="outline"
        leftIcon={<Plus className="h-4 w-4" />}
        onClick={addQuestion}
        disabled={disabled || value.questions.length >= QUIZ_LIMITS.maxQuestions}
      >
        Agregar pregunta
      </Button>
    </div>
  );
}

function QuestionEditor({
  index,
  total,
  question,
  issues,
  disabled,
  onChange,
  onMove,
  onRemove,
}: {
  index: number;
  total: number;
  question: QuizQuestion;
  issues: QuizValidationIssue[];
  disabled?: boolean;
  onChange: (patch: Partial<QuizQuestion>) => void;
  onMove: (dir: -1 | 1) => void;
  onRemove: () => void;
}) {
  const radioName = `correct-${question.id}`;

  function setOptionText(optionId: string, text: string) {
    onChange({
      options: question.options.map((o) =>
        o.id === optionId ? { ...o, text } : o,
      ),
    });
  }

  function addOption() {
    onChange({ options: [...question.options, { id: uid('o'), text: '' }] });
  }

  function removeOption(optionId: string) {
    onChange({
      options: question.options.filter((o) => o.id !== optionId),
      ...(question.correct_option_id === optionId
        ? { correct_option_id: '' }
        : {}),
    });
  }

  return (
    <li
      className={cn(
        'rounded-xl border bg-white p-4 shadow-sm',
        issues.length > 0 ? 'border-rose-300' : 'border-slate-200',
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Pregunta {index + 1}
        </p>
        <div className="flex items-center gap-1">
          <IconButton
            label="Subir pregunta"
            disabled={disabled || index === 0}
            onClick={() => onMove(-1)}
          >
            <ArrowUp className="h-4 w-4" />
          </IconButton>
          <IconButton
            label="Bajar pregunta"
            disabled={disabled || index === total - 1}
            onClick={() => onMove(1)}
          >
            <ArrowDown className="h-4 w-4" />
          </IconButton>
          <IconButton label="Borrar pregunta" disabled={disabled} onClick={onRemove}>
            <Trash2 className="h-4 w-4 text-rose-600" />
          </IconButton>
        </div>
      </div>

      <textarea
        rows={2}
        disabled={disabled}
        placeholder="Escribe la pregunta"
        aria-label={`Texto de la pregunta ${index + 1}`}
        value={question.text}
        onChange={(e) => onChange({ text: e.target.value })}
        className="focus-ring mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
      />

      <fieldset className="mt-3">
        <legend className="text-xs text-slate-500">
          Opciones — marca el círculo de la respuesta correcta
        </legend>
        <div className="mt-2 space-y-2">
          {question.options.map((opt, i) => {
            const isCorrect = question.correct_option_id === opt.id;
            return (
              <div
                key={opt.id}
                className={cn(
                  'flex items-center gap-2 rounded-lg border px-2 py-1.5',
                  isCorrect
                    ? 'border-emerald-300 bg-emerald-50'
                    : 'border-slate-200',
                )}
              >
                <input
                  type="radio"
                  name={radioName}
                  disabled={disabled}
                  checked={isCorrect}
                  onChange={() => onChange({ correct_option_id: opt.id })}
                  aria-label={`Marcar opción ${LETTERS[i] ?? i + 1} como correcta`}
                  className="h-4 w-4 shrink-0 accent-emerald-600"
                />
                <span className="w-4 shrink-0 text-xs font-semibold text-slate-400">
                  {LETTERS[i] ?? '•'}
                </span>
                <input
                  type="text"
                  disabled={disabled}
                  placeholder={`Opción ${LETTERS[i] ?? i + 1}`}
                  value={opt.text}
                  onChange={(e) => setOptionText(opt.id, e.target.value)}
                  className="min-w-0 flex-1 bg-transparent px-1 py-1 text-sm outline-none"
                />
                {isCorrect ? (
                  <span className="shrink-0 text-[11px] font-semibold text-emerald-700">
                    Correcta
                  </span>
                ) : null}
                <IconButton
                  label={`Quitar opción ${LETTERS[i] ?? i + 1}`}
                  disabled={
                    disabled || question.options.length <= QUIZ_LIMITS.minOptions
                  }
                  onClick={() => removeOption(opt.id)}
                >
                  <X className="h-4 w-4" />
                </IconButton>
              </div>
            );
          })}
        </div>
        {question.options.length < QUIZ_LIMITS.maxOptions ? (
          <button
            type="button"
            disabled={disabled}
            onClick={addOption}
            className="focus-ring mt-2 inline-flex items-center gap-1 rounded-md px-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
          >
            <Plus className="h-3.5 w-3.5" /> Agregar opción
          </button>
        ) : null}
      </fieldset>

      <label className="mt-3 block text-xs text-slate-500">
        Explicación (opcional, el alumno la ve después de contestar)
        <textarea
          rows={2}
          disabled={disabled}
          value={question.explanation ?? ''}
          onChange={(e) => onChange({ explanation: e.target.value })}
          className="focus-ring mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800"
        />
      </label>

      {issues.length > 0 ? (
        <ul className="mt-2 space-y-0.5 text-xs text-rose-600">
          {issues.map((i) => (
            <li key={i.message}>{i.message}</li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}

function IconButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="focus-ring inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30"
    >
      {children}
    </button>
  );
}
