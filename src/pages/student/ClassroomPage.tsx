import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom';
import { ClassroomLayout } from '@/components/classroom/ClassroomLayout';
import { ClassroomTopbar } from '@/components/classroom/ClassroomTopbar';
import { CourseSidebar } from '@/components/classroom/CourseSidebar';
import { LessonContentArea } from '@/components/classroom/LessonContentArea';
import { MobileClassroomTabs } from '@/components/classroom/MobileClassroomTabs';
import { RightLearningPanel } from '@/components/classroom/RightLearningPanel';
import { FileViewer } from '@/components/classroom/viewers/FileViewer';
import { LessonNavigation } from '@/components/classroom/progress/LessonNavigation';
import { NotesPanel } from '@/components/classroom/notes/NotesPanel';
import { AIMentorPanel } from '@/components/classroom/ai/AIMentorPanel';
import { SelectedTextActionMenu } from '@/components/classroom/notes/SelectedTextActionMenu';
import {
  EmptyState,
  ErrorState,
  FullScreenSpinner,
} from '@/components/common';
import {
  useCourseStructure,
  useFirstLessonId,
} from '@/hooks/useCourseStructure';
import { useLessonData } from '@/hooks/useLessonData';
import {
  computeCoursePercentage,
  useCourseProgress,
} from '@/hooks/useLessonProgress';
import { useNextPrevLesson } from '@/hooks/useNextPrevLesson';
import { useNotes } from '@/hooks/useNotes';
import { useSelectedText } from '@/hooks/useSelectedText';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { useClassroomStore } from '@/stores/useClassroomStore';
import { useAuth } from '@/hooks/useAuth';
import { coursesRepo } from '@/lib/courses/coursesRepo';
import type { AppUser } from '@/types/auth';
import { buildLoginUrl } from '@/lib/auth/loginRedirect';
import { isSupabaseConfigured } from '@/lib/supabase/client';
import { getOrderedLessons } from '@/lib/courses/orderLessons';
import { buildAccessRequestUrl } from '@/config/brand';
import type { CourseStructure } from '@/types/course';
import { useI18n } from '@/i18n';

export function ClassroomPage() {
  const { courseSlug, lessonId } = useParams();
  const location = useLocation();
  const { user, isAuthenticated, authReady } = useAuth();
  const { t } = useI18n();

  if (!authReady) {
    return <FullScreenSpinner label={t.common.loadingSession} />;
  }
  if (!isAuthenticated) {
    if (isSupabaseConfigured()) {
      return (
        <Navigate
          to={buildLoginUrl(location.pathname, location.search)}
          replace
        />
      );
    }
    return <Navigate to="/" replace />;
  }
  if (!courseSlug) {
    return <Navigate to="/" replace />;
  }

  return (
    <ClassroomPageAuthed
      courseSlug={courseSlug}
      lessonId={lessonId}
      user={user}
    />
  );
}

function ClassroomPageAuthed({
  courseSlug,
  lessonId,
  user,
}: {
  courseSlug: string;
  lessonId: string | undefined;
  user: AppUser;
}) {
  const { t } = useI18n();
  const gateQuery = useQuery({
    queryKey: ['aula-gate', user.id, user.role, courseSlug],
    queryFn: () =>
      coursesRepo.resolveAulaGate({
        userId: user.id,
        role: user.role,
        courseSlug,
      }),
    enabled: true,
  });

  const structureQuery = useCourseStructure(courseSlug);
  const firstLessonQuery = useFirstLessonId(
    !lessonId ? courseSlug : undefined,
  );

  if (gateQuery.isLoading) {
    return <FullScreenSpinner label={t.classroom.loading} />;
  }

  if (gateQuery.isError) {
    return (
      <FullScreenError
        onRetry={() => {
          void gateQuery.refetch();
        }}
      />
    );
  }

  if (gateQuery.data === 'forbidden') {
    return <Navigate to="/dashboard" replace />;
  }

  if (gateQuery.data === 'not_found') {
    return <Navigate to="/404" replace />;
  }

  const previewOnly = gateQuery.data === 'preview';

  if (!lessonId && previewOnly) {
    if (structureQuery.isLoading) {
      return <FullScreenSpinner label={t.classroom.loading} />;
    }
    if (structureQuery.isError || !structureQuery.data) {
      return <FullScreenError onRetry={() => void structureQuery.refetch()} />;
    }
    const firstPreview = getOrderedLessons(structureQuery.data).find(
      (l) => l.is_preview && l.status === 'published',
    );
    if (firstPreview) {
      return (
        <Navigate to={`/aprender/${courseSlug}/${firstPreview.id}`} replace />
      );
    }
    return <Navigate to={`/cursos/${courseSlug}`} replace />;
  }

  if (!lessonId) {
    if (firstLessonQuery.isLoading) {
      return <FullScreenSpinner label={t.classroom.loading} />;
    }
    if (firstLessonQuery.data) {
      return (
        <Navigate
          to={`/aprender/${courseSlug}/${firstLessonQuery.data}`}
          replace
        />
      );
    }
    if (structureQuery.isError || firstLessonQuery.isError) {
      return (
        <FullScreenError
          onRetry={() => {
            void structureQuery.refetch();
            void firstLessonQuery.refetch();
          }}
        />
      );
    }
    // Curso publicado sin lecciones visibles (p. ej. todas en borrador): antes
    // quedaba un spinner infinito.
    if (firstLessonQuery.isSuccess && !firstLessonQuery.data) {
      return <NoLessonsState courseSlug={courseSlug} />;
    }
    return <FullScreenSpinner label={t.classroom.loading} />;
  }

  return (
    <ClassroomPageInner
      courseSlug={courseSlug}
      lessonId={lessonId}
      previewOnly={previewOnly}
    />
  );
}

/** En modo muestra el aula solo incluye las lecciones de muestra. */
function onlyPreviewLessons(s: CourseStructure): CourseStructure {
  return {
    ...s,
    lessons: s.lessons.filter((l) => l.is_preview && l.status === 'published'),
  };
}

function ClassroomPageInner({
  courseSlug,
  lessonId,
  previewOnly,
}: {
  courseSlug: string;
  lessonId: string;
  previewOnly: boolean;
}) {
  const navigate = useNavigate();
  const { t } = useI18n();
  const structureQuery = useCourseStructure(courseSlug);
  const lessonQuery = useLessonData({ courseSlug, lessonId });

  const structure = useMemo(() => {
    const s = structureQuery.data ?? null;
    return s && previewOnly ? onlyPreviewLessons(s) : s;
  }, [structureQuery.data, previewOnly]);
  const lockedLesson =
    previewOnly &&
    Boolean(structure) &&
    !structure!.lessons.some((l) => l.id === lessonId);
  const lesson = lessonQuery.data?.lesson ?? null;
  const courseId = structure?.course.id;

  const { progressByLessonId, markStarted, markCompleted, isCompleting } =
    useCourseProgress(courseId);

  const { previous, next } = useNextPrevLesson(structure, lessonId);

  const activeMobileTab = useClassroomStore((s) => s.activeMobileTab);
  const setActiveMobileTab = useClassroomStore((s) => s.setActiveMobileTab);
  const rightPanelTab = useClassroomStore((s) => s.rightPanelTab);
  const setRightPanelTab = useClassroomStore((s) => s.setRightPanelTab);
  const openAiPanel = useClassroomStore((s) => s.openAiPanel);
  const setAiMode = useClassroomStore((s) => s.setAiMode);
  const setPendingAIPrompt = useClassroomStore((s) => s.setPendingAIPrompt);

  useSelectedText();
  const { createNote } = useNotes({ courseId, lessonId });

  const [completeError, setCompleteError] = useState<string | null>(null);
  useEffect(() => {
    setCompleteError(null);
  }, [lessonId]);

  useEffect(() => {
    if (!courseId || !lessonId) return;
    void markStarted(lessonId).catch(() => {
      /* mock-only: ignore in demo */
    });
  }, [courseId, lessonId, markStarted]);

  const totalLessons = structure?.lessons.length ?? 0;
  const completedLessons = useMemo(() => {
    if (!structure) return 0;
    let count = 0;
    structure.lessons.forEach((l) => {
      if (progressByLessonId.get(l.id)?.status === 'completed') count += 1;
    });
    return count;
  }, [structure, progressByLessonId]);

  const percentage = computeCoursePercentage(totalLessons, completedLessons);

  const currentProgress = progressByLessonId.get(lessonId);
  const isCompleted = currentProgress?.status === 'completed';

  const isLoading = structureQuery.isLoading || lessonQuery.isLoading;
  const isError = structureQuery.isError || lessonQuery.isError;

  useKeyboardShortcuts({
    onPrevious: previous
      ? () => navigate(`/aprender/${courseSlug}/${previous.id}`)
      : undefined,
    onNext: next
      ? () => navigate(`/aprender/${courseSlug}/${next.id}`)
      : undefined,
    onNewNote: () => {
      setRightPanelTab('notes');
      setActiveMobileTab('notes');
    },
    onOpenMentor: () => {
      setRightPanelTab('mentor');
      setActiveMobileTab('mentor');
    },
  });

  if (isError && !structure) {
    return (
      <FullScreenError
        onRetry={() => {
          void structureQuery.refetch();
          void lessonQuery.refetch();
        }}
      />
    );
  }

  if (lockedLesson && structure) {
    return (
      <LockedLessonState
        courseSlug={courseSlug}
        courseTitle={structure.course.title}
        firstPreviewId={getOrderedLessons(structure)[0]?.id}
      />
    );
  }

  async function handleComplete() {
    if (!lessonId) return;
    setCompleteError(null);
    try {
      await markCompleted(lessonId);
      if (next) {
        navigate(`/aprender/${courseSlug}/${next.id}`);
      }
    } catch (err) {
      console.error('[aula] No se pudo marcar la lección como completada', err);
      setCompleteError(t.classroom.completeError);
    }
  }

  return (
    <ClassroomLayout
      activeMobileTab={activeMobileTab}
      topbar={
        <ClassroomTopbar
          course={structure?.course}
          lesson={lesson}
          percentage={percentage}
          totalLessons={totalLessons}
          completedLessons={completedLessons}
          previousLesson={previous}
          nextLesson={next}
          isCompleted={isCompleted}
          isCompleting={isCompleting}
          onComplete={handleComplete}
          loading={isLoading}
        />
      }
      sidebar={
        <CourseSidebar
          structure={structure}
          currentLessonId={lessonId}
          progressByLessonId={progressByLessonId}
          isLoading={structureQuery.isLoading}
          isError={structureQuery.isError}
          onRetry={() => void structureQuery.refetch()}
          onLessonNavigate={() => setActiveMobileTab('content')}
        />
      }
      content={
        <LessonContentArea lesson={lesson} loading={lessonQuery.isLoading}>
          {previewOnly && structure ? (
            <PreviewBanner
              courseSlug={courseSlug}
              courseTitle={structure.course.title}
            />
          ) : null}
          {completeError ? (
            <div
              role="alert"
              className="mx-3 mt-3 flex items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900"
            >
              <span>{completeError}</span>
              <button
                type="button"
                className="focus-ring shrink-0 rounded-md px-1.5 text-xs font-semibold text-rose-800 hover:bg-rose-100"
                onClick={() => setCompleteError(null)}
              >
                {t.common.close}
              </button>
            </div>
          ) : null}
          <FileViewer
            lesson={lesson}
            loading={lessonQuery.isLoading}
            isError={lessonQuery.isError}
            onRetry={() => void lessonQuery.refetch()}
          />
          <div className="border-t border-slate-200 bg-white px-3 py-3 xl:hidden">
            <LessonNavigation
              courseSlug={courseSlug}
              previousLesson={previous}
              nextLesson={next}
              isCompleted={isCompleted}
              isCompleting={isCompleting}
              onComplete={handleComplete}
              requiresQuiz={lesson?.file_type === 'quiz'}
              hideLabelOnMobile
              size="sm"
            />
          </div>
        </LessonContentArea>
      }
      rightPanel={
        <RightLearningPanel
          activeTab={rightPanelTab}
          onTabChange={setRightPanelTab}
          notesContent={
            <NotesPanel courseId={courseId} lessonId={lessonId} />
          }
          mentorContent={
            previewOnly ? (
              <div className="p-4">
                <EmptyState
                  title={t.classroom.mentorTitle}
                  description={t.classroom.mentorPreviewOnly}
                  compact
                />
              </div>
            ) : (
              <AIMentorPanel
                courseId={courseId}
                lessonId={lessonId}
                course={structure?.course}
                lesson={lesson}
              />
            )
          }
        />
      }
      mobileTabs={
        <>
          <SelectedTextActionMenu
            courseId={courseId}
            lessonId={lessonId}
            onSaveAsNote={async (input) => {
              await createNote(input);
              setRightPanelTab('notes');
              setActiveMobileTab('notes');
            }}
            onAskAI={({ initialPrompt, mode }) => {
              setAiMode(mode);
              setPendingAIPrompt(initialPrompt);
              openAiPanel();
            }}
          />
          <MobileClassroomTabs
            active={activeMobileTab}
            onChange={(t) => {
              setActiveMobileTab(t);
              if (t === 'notes') setRightPanelTab('notes');
              if (t === 'mentor') setRightPanelTab('mentor');
            }}
          />
        </>
      }
    />
  );
}

function PreviewBanner({
  courseSlug,
  courseTitle,
}: {
  courseSlug: string;
  courseTitle: string;
}) {
  const { t } = useI18n();
  const requestUrl = buildAccessRequestUrl(courseTitle);
  return (
    <div className="mx-3 mt-3 flex flex-col gap-2 rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-900 sm:flex-row sm:items-center sm:justify-between">
      <span>
        {t.classroom.previewBefore}
        <strong>{t.classroom.previewStrong}</strong>
        {t.classroom.previewAfter}
      </span>
      <div className="flex shrink-0 gap-2">
        {requestUrl ? (
          <a
            href={requestUrl}
            target="_blank"
            rel="noreferrer"
            className="focus-ring inline-flex h-8 items-center rounded-lg bg-brand-600 px-3 text-xs font-semibold text-white shadow-sm hover:bg-brand-700"
          >
            {t.courseDetail.requestAccess}
          </a>
        ) : null}
        <Link
          to={`/cursos/${courseSlug}`}
          className="focus-ring inline-flex h-8 items-center rounded-lg border border-brand-200 bg-white px-3 text-xs font-semibold text-brand-800 hover:bg-brand-50"
        >
          {t.classroom.seeSyllabus}
        </Link>
      </div>
    </div>
  );
}

function LockedLessonState({
  courseSlug,
  courseTitle,
  firstPreviewId,
}: {
  courseSlug: string;
  courseTitle: string;
  firstPreviewId?: string;
}) {
  const { t } = useI18n();
  const requestUrl = buildAccessRequestUrl(courseTitle);
  return (
    <div className="flex h-[100dvh] items-center justify-center bg-slate-50 p-6">
      <div className="max-w-md">
        <EmptyState
          title={t.classroom.lockedTitle}
          description={t.classroom.lockedDescription}
        />
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {firstPreviewId ? (
            <Link
              to={`/aprender/${courseSlug}/${firstPreviewId}`}
              className="focus-ring inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
            >
              {t.classroom.seePreviewLesson}
            </Link>
          ) : null}
          {requestUrl ? (
            <a
              href={requestUrl}
              target="_blank"
              rel="noreferrer"
              className="focus-ring inline-flex h-9 items-center rounded-lg bg-brand-600 px-3.5 text-sm font-medium text-white shadow-sm transition hover:bg-brand-700"
            >
              {t.courseDetail.requestAccess}
            </a>
          ) : (
            <Link
              to={`/cursos/${courseSlug}`}
              className="focus-ring inline-flex h-9 items-center rounded-lg bg-brand-600 px-3.5 text-sm font-medium text-white shadow-sm transition hover:bg-brand-700"
            >
              {t.classroom.seeCourse}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

function NoLessonsState({ courseSlug }: { courseSlug: string }) {
  const { t } = useI18n();
  return (
    <div className="flex h-[100dvh] items-center justify-center bg-slate-50 p-6">
      <div className="max-w-md">
        <EmptyState
          title={t.classroom.noLessonsTitle}
          description={t.classroom.noLessonsDescription}
        />
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <Link
            to={`/cursos/${courseSlug}`}
            className="focus-ring inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            {t.classroom.seeCourseDetails}
          </Link>
          <Link
            to="/cursos"
            className="focus-ring inline-flex h-9 items-center rounded-lg bg-brand-600 px-3.5 text-sm font-medium text-white shadow-sm transition hover:bg-brand-700"
          >
            {t.landing.goToCatalog}
          </Link>
        </div>
      </div>
    </div>
  );
}

function FullScreenError({ onRetry }: { onRetry: () => void }) {
  const { t } = useI18n();
  return (
    <div className="flex h-[100dvh] items-center justify-center bg-slate-50 p-6">
      <ErrorState
        title={t.classroom.loadError}
        description={t.classroom.loadErrorDescription}
        onRetry={onRetry}
      />
    </div>
  );
}
