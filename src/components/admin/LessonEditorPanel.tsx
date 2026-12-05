import { useEffect, useRef, useState } from 'react';
import { useForm, type FieldPath } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { lessonFormSchema } from '@/lib/admin/lessonFormSchema';
import type { LessonFilesPatch, LessonFormValues } from '@/types/admin';

const EMPTY_LESSON_FORM: LessonFormValues = {
  title: '',
  description: '',
  content_text: '',
  ai_context: '',
  video_url: '',
  pdf_url: '',
  file_url: '',
  file_type: 'text',
  duration_minutes: 0,
  order_index: 0,
  is_preview: false,
  status: 'draft',
};
import { lessonToFormValues } from '@/lib/admin/mapLessonToForm';
import { Button } from '@/components/ui/Button';
import { adminCoursesRepo } from '@/lib/courses/adminCoursesRepo';
import { queryKeys } from '@/hooks/queryKeys';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { ErrorState } from '@/components/common/ErrorState';
import { LessonAulaPreviewPanel } from '@/components/admin/LessonAulaPreviewPanel';
import { LessonAssetUploader } from '@/components/admin/LessonAssetUploader';
import { QuizEditor } from '@/components/admin/QuizEditor';
import { emptyQuizInput } from '@/lib/quiz/quizDraft';
import { quizRepo } from '@/lib/quiz/quizRepo';
import {
  validateQuiz,
  type QuizValidationIssue,
} from '@/lib/quiz/validateQuiz';
import type { LessonQuizInput } from '@/types/quiz';

interface Props {
  courseId: string;
  lessonId: string;
}

export function LessonEditorPanel({ courseId, lessonId }: Props) {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: queryKeys.admin.course(courseId),
    queryFn: () => adminCoursesRepo.getStructure(courseId),
  });

  const lesson = q.data?.lessons.find((l) => l.id === lessonId);

  const {
    register,
    handleSubmit,
    reset,
    resetField,
    watch,
    getValues,
    setError,
    clearErrors,
    formState: { isSubmitting, isDirty, errors },
  } = useForm<LessonFormValues>({ defaultValues: EMPTY_LESSON_FORM });

  const [formMessage, setFormMessage] = useState<
    { kind: 'ok' | 'error'; text: string } | null
  >(null);

  // Cargamos el formulario una sola vez por lección. Las recargas del curso
  // (mover de capítulo, subir archivos, guardar) no deben borrar lo que el
  // admin está escribiendo.
  const loadedLessonIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (!q.data || loadedLessonIdRef.current === lessonId) return;
    const l = q.data.lessons.find((x) => x.id === lessonId);
    if (l) {
      reset(lessonToFormValues(l));
      loadedLessonIdRef.current = lessonId;
      setFormMessage(null);
    }
  }, [q.data, lessonId, reset]);

  // ---------- Examen (solo lecciones tipo `quiz`) ----------
  const isQuiz = watch('file_type') === 'quiz';
  const quizQuery = useQuery({
    queryKey: queryKeys.quiz.admin(lessonId),
    queryFn: () => quizRepo.getForAdmin(lessonId),
    enabled: isQuiz,
  });
  const [quizDraft, setQuizDraft] = useState<LessonQuizInput | null>(null);
  const [quizSaved, setQuizSaved] = useState('');
  const [quizIssues, setQuizIssues] = useState<QuizValidationIssue[]>([]);
  const loadedQuizLessonIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (!isQuiz || !quizQuery.isSuccess) return;
    if (loadedQuizLessonIdRef.current === lessonId) return;
    const saved = quizQuery.data;
    const draft: LessonQuizInput = saved
      ? {
          pass_percent: saved.pass_percent,
          show_correct_answers: saved.show_correct_answers,
          questions: saved.questions,
        }
      : emptyQuizInput();
    setQuizDraft(draft);
    setQuizSaved(saved ? JSON.stringify(draft) : '');
    setQuizIssues([]);
    loadedQuizLessonIdRef.current = lessonId;
  }, [isQuiz, quizQuery.isSuccess, quizQuery.data, lessonId]);
  const quizDirty =
    isQuiz && quizDraft !== null && JSON.stringify(quizDraft) !== quizSaved;

  function invalidateLessonQueries(slug?: string) {
    qc.invalidateQueries({ queryKey: queryKeys.admin.course(courseId) });
    const s = slug ?? q.data?.course.slug;
    if (s) {
      qc.invalidateQueries({ queryKey: queryKeys.course.structureBySlug(s) });
      qc.invalidateQueries({ queryKey: queryKeys.course.lesson(s, lessonId) });
    }
  }

  function onFilesPersisted(patch: LessonFilesPatch) {
    // El cambio ya está guardado: actualizamos valor y "valor guardado" del
    // formulario para que no cuente como cambio pendiente.
    if (patch.pdf_url !== undefined) {
      resetField('pdf_url', { defaultValue: patch.pdf_url ?? '' });
    }
    if (patch.file_url !== undefined) {
      resetField('file_url', { defaultValue: patch.file_url ?? '' });
    }
    if (patch.file_type !== undefined) {
      resetField('file_type', { defaultValue: patch.file_type });
    }
    invalidateLessonQueries();
  }

  const assignMutation = useMutation({
    mutationFn: (placement: { moduleId?: string; sectionId?: string }) =>
      adminCoursesRepo.assignLessonPlacement(courseId, lessonId, placement),
    onSuccess: (structure) => {
      invalidateLessonQueries(structure?.course.slug);
    },
  });

  const saveMutation = useMutation({
    mutationFn: (values: LessonFormValues) =>
      adminCoursesRepo.updateLesson(courseId, lessonId, values),
    onSuccess: (structure) => {
      qc.invalidateQueries({ queryKey: queryKeys.admin.course(courseId) });
      qc.invalidateQueries({ queryKey: queryKeys.admin.courses() });
      const slug = structure?.course.slug ?? q.data?.course.slug;
      if (slug) {
        qc.invalidateQueries({
          queryKey: queryKeys.course.structureBySlug(slug),
        });
        qc.invalidateQueries({
          queryKey: queryKeys.course.lesson(slug, lessonId),
        });
      }
      const l = structure?.lessons.find((x) => x.id === lessonId);
      if (l) reset(lessonToFormValues(l));
    },
  });

  async function onSubmit(values: LessonFormValues) {
    setFormMessage(null);
    clearErrors();
    const parsed = lessonFormSchema.safeParse(values);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (typeof field === 'string') {
          setError(field as FieldPath<LessonFormValues>, {
            message: issue.message,
          });
        }
      }
    }

    let quizToSave: LessonQuizInput | null = null;
    if (values.file_type === 'quiz') {
      if (!quizDraft) {
        setFormMessage({
          kind: 'error',
          text: 'El examen todavía está cargando. Espera un momento e inténtalo de nuevo.',
        });
        return;
      }
      const { issues, cleaned } = validateQuiz(quizDraft);
      setQuizIssues(issues);
      if (issues.length === 0) quizToSave = cleaned;
    } else {
      setQuizIssues([]);
    }

    if (!parsed.success || (values.file_type === 'quiz' && !quizToSave)) {
      setFormMessage({
        kind: 'error',
        text: 'No se guardó: revisa lo marcado en rojo.',
      });
      return;
    }

    try {
      // Primero las preguntas: si fallan, la lección no queda como examen vacío.
      if (quizToSave) {
        await quizRepo.save(courseId, lessonId, quizToSave);
        setQuizDraft(quizToSave);
        setQuizSaved(JSON.stringify(quizToSave));
        void qc.invalidateQueries({ queryKey: ['quiz'] });
      }
      await saveMutation.mutateAsync(parsed.data);
      setFormMessage({
        kind: 'ok',
        text: quizToSave ? 'Lección y examen guardados.' : 'Lección guardada.',
      });
    } catch (e) {
      console.error('[admin] Error al guardar lección', e);
      setFormMessage({
        kind: 'error',
        text: 'No se pudo guardar. Revisa tu conexión e inténtalo de nuevo.',
      });
    }
  }

  if (q.isLoading) {
    return <LoadingSkeleton variant="sidebar" rows={8} />;
  }
  if (q.isError || !q.data || !lesson) {
    return (
      <ErrorState
        title="Lección no encontrada"
        description="Vuelve al constructor e intenta de nuevo."
      />
    );
  }

  const structure = q.data;
  const isModular = structure.course.structure_type === 'modular';
  const modules = [...structure.modules].sort(
    (a, b) => a.order_index - b.order_index,
  );
  const sectionsInModule = structure.sections.filter(
    (s) => s.module_id === lesson.module_id,
  );

  const previewValues = watch();

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(280px,360px)] lg:items-start">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="surface-panel min-w-0 space-y-6 p-6"
      >
      <div className="grid gap-4 md:grid-cols-2">
        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-slate-600">
            Título
          </label>
          <input
            className="focus-ring mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            {...register('title')}
          />
          {errors.title?.message ? (
            <p className="mt-1 text-xs text-rose-600">{errors.title.message}</p>
          ) : null}
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-slate-600">
            {isQuiz ? 'Instrucciones del examen (opcional)' : 'Descripción corta'}
          </label>
          <textarea
            rows={2}
            className="focus-ring mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            {...register('description')}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600">
            Tipo de contenido
          </label>
          <select
            className="focus-ring mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            {...register('file_type')}
          >
            <option value="text">Texto</option>
            <option value="pdf">PDF</option>
            <option value="video">Video</option>
            <option value="pptx">Presentación</option>
            <option value="mixed">Mixto</option>
            <option value="unsupported">Otro / descarga</option>
            <option value="quiz">Examen (opción múltiple)</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600">
            Duración (min)
          </label>
          <input
            type="number"
            className="focus-ring mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            {...register('duration_minutes')}
          />
        </div>
        <div className="flex flex-col gap-2 md:col-span-2 md:flex-row md:items-center">
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" {...register('is_preview')} />
            Lección de muestra gratis (la puede ver quien no tiene acceso)
          </label>
          <div className="flex items-center gap-2 text-sm text-slate-700">
            <span className="text-xs font-medium text-slate-600">Estado</span>
            <select
              className="focus-ring rounded-lg border border-slate-200 px-2 py-1 text-sm"
              {...register('status')}
            >
              <option value="draft">Borrador</option>
              <option value="published">Publicado</option>
            </select>
          </div>
        </div>
        {isQuiz ? (
          quizDraft ? (
            <QuizEditor
              value={quizDraft}
              onChange={(next) => {
                setQuizDraft(next);
                setFormMessage(null);
              }}
              issues={quizIssues}
              disabled={isSubmitting || saveMutation.isPending}
            />
          ) : quizQuery.isError ? (
            <div className="md:col-span-2">
              <ErrorState
                title="No pudimos cargar el examen"
                description="Revisa tu conexión e inténtalo de nuevo."
                onRetry={() => void quizQuery.refetch()}
              />
            </div>
          ) : (
            <div className="md:col-span-2">
              <LoadingSkeleton variant="sidebar" rows={3} />
            </div>
          )
        ) : (
        <>
        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-slate-600">
            Texto de la lección
          </label>
          <textarea
            rows={10}
            className="focus-ring mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm"
            {...register('content_text')}
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-slate-600">
            Contexto IA (lección)
          </label>
          <textarea
            rows={4}
            className="focus-ring mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            {...register('ai_context')}
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-slate-600">
            Video URL
          </label>
          <input
            className="focus-ring mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm"
            {...register('video_url')}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600">
            PDF URL
          </label>
          <input
            className="focus-ring mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm"
            {...register('pdf_url')}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600">
            Archivo / PPT URL
          </label>
          <input
            className="focus-ring mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm"
            {...register('file_url')}
          />
        </div>

        <LessonAssetUploader
          courseId={courseId}
          lessonId={lessonId}
          getValues={getValues}
          onFilesPersisted={onFilesPersisted}
        />
        </>
        )}
      </div>

      {isModular ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Ubicación en el temario
          </p>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            <div>
              <label className="block text-xs text-slate-600">Capítulo</label>
              <select
                className="focus-ring mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                value={lesson.module_id ?? ''}
                disabled={assignMutation.isPending}
                onChange={(e) => {
                  const v = e.target.value || undefined;
                  assignMutation.mutate({
                    moduleId: v,
                    sectionId: undefined,
                  });
                }}
              >
                <option value="">Sin capítulo</option>
                {modules.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-600">Sección</label>
              <select
                className="focus-ring mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                value={lesson.section_id ?? ''}
                disabled={!lesson.module_id || assignMutation.isPending}
                onChange={(e) => {
                  const v = e.target.value || undefined;
                  assignMutation.mutate({
                    moduleId: lesson.module_id,
                    sectionId: v,
                  });
                }}
              >
                <option value="">Sin sección</option>
                {sectionsInModule.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-4">
        {formMessage ? (
          <p
            role="status"
            className={
              formMessage.kind === 'ok'
                ? 'text-sm text-emerald-700'
                : 'text-sm text-rose-600'
            }
          >
            {formMessage.text}
          </p>
        ) : isDirty || quizDirty ? (
          <p className="text-sm text-amber-700">Tienes cambios sin guardar.</p>
        ) : null}
        <Button type="submit" loading={isSubmitting || saveMutation.isPending}>
          Guardar lección
        </Button>
      </div>
    </form>

      <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
        <LessonAulaPreviewPanel
          courseTitle={structure.course.title}
          values={previewValues}
          quizQuestionCount={isQuiz ? (quizDraft?.questions.length ?? 0) : undefined}
        />
      </div>
    </div>
  );
}
