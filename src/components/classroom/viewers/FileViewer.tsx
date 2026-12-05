import { lazy, Suspense } from 'react';
import type { Lesson } from '@/types/lesson';
import { detectFileType, isPdfPath } from '@/lib/files/fileType';
import { FileLoadingState } from '@/components/common/FileLoadingState';
import { FileErrorState } from '@/components/common/FileErrorState';
import { TextLessonViewer } from './TextLessonViewer';
import { VideoLessonPlayer } from './VideoLessonPlayer';
import { UnsupportedFileViewer } from './UnsupportedFileViewer';
import { QuizLessonViewer } from './QuizLessonViewer';
import { useI18n } from '@/i18n';

const PdfViewer = lazy(() =>
  import('./PdfViewer').then((m) => ({ default: m.PdfViewer })),
);
const PowerPointViewer = lazy(() =>
  import('./PowerPointViewer').then((m) => ({ default: m.PowerPointViewer })),
);

interface Props {
  lesson: Lesson | null | undefined;
  loading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
}

export function FileViewer({ lesson, loading, isError, onRetry }: Props) {
  const { t } = useI18n();
  if (loading) {
    return <FileLoadingState label={t.viewers.loadingLesson} />;
  }
  if (isError || !lesson) {
    return (
      <FileErrorState
        title={t.viewers.lessonUnavailable}
        description={t.viewers.lessonUnavailableDescription}
        onRetry={onRetry}
      />
    );
  }

  if (lesson.file_type === 'quiz') {
    return <QuizLessonViewer lesson={lesson} />;
  }

  const fileType = detectFileType({
    fileType: lesson.file_type,
    videoUrl: lesson.video_url,
    pdfUrl: lesson.pdf_url,
    fileUrl: lesson.file_url,
    contentText: lesson.content_text,
  });

  const parts = getLessonParts(lesson);
  const partCount = [
    parts.hasText,
    parts.hasVideo,
    parts.hasPdf,
    parts.hasOtherFile,
  ].filter(Boolean).length;

  // Si la lección trae más de una cosa (texto, video, PDF), se muestra todo en
  // una sola página que se baja con scroll, sin importar el tipo declarado:
  // así nunca se esconde el texto de una lección de video o de PDF.
  if (lesson.file_type === 'mixed' || fileType === 'mixed' || partCount > 1) {
    // key: al cambiar de lección la página empieza arriba, no donde se quedó.
    return <MixedLessonView key={lesson.id} lesson={lesson} parts={parts} />;
  }

  switch (fileType) {
    case 'pdf':
      return (
        <Suspense fallback={<FileLoadingState label={t.viewers.loadingPdf} />}>
          <PdfViewer lesson={lesson} />
        </Suspense>
      );
    case 'video':
      return <VideoLessonPlayer lesson={lesson} />;
    case 'pptx':
      return (
        <Suspense fallback={<FileLoadingState label={t.viewers.loadingPresentation} />}>
          <PowerPointViewer lesson={lesson} />
        </Suspense>
      );
    case 'text':
      return <TextLessonViewer lesson={lesson} />;
    default:
      return <UnsupportedFileViewer lesson={lesson} />;
  }
}

interface LessonParts {
  hasText: boolean;
  hasVideo: boolean;
  hasPdf: boolean;
  /** Archivo que no es PDF (p. ej. un PPT): se ofrece para abrirlo aparte. */
  hasOtherFile: boolean;
}

function getLessonParts(lesson: Lesson): LessonParts {
  const fileUrl = lesson.file_url?.trim() ?? '';
  const hasPdf = Boolean(lesson.pdf_url?.trim()) || isPdfPath(fileUrl);
  return {
    hasText: Boolean(lesson.content_text?.trim()),
    hasVideo: Boolean(lesson.video_url?.trim()),
    hasPdf,
    hasOtherFile: Boolean(fileUrl) && !hasPdf,
  };
}

/**
 * Lección con varias partes: título, video, texto y PDF, una debajo de otra.
 * Cada parte ocupa su alto natural (el PDF, un recuadro alto con su propio
 * scroll) y la página completa se baja con scroll.
 */
function MixedLessonView({
  lesson,
  parts,
}: {
  lesson: Lesson;
  parts: LessonParts;
}) {
  const { t } = useI18n();
  const empty =
    !parts.hasText && !parts.hasVideo && !parts.hasPdf && !parts.hasOtherFile;
  return (
    <div className="scrollbar-thin h-full min-h-0 overflow-y-auto">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-6 md:px-8 md:py-8">
        <header className="flex flex-col gap-1.5">
          <h2 className="text-balance text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
            {lesson.title}
          </h2>
          {lesson.description ? (
            <p className="text-balance text-sm text-slate-600 md:text-base">
              {lesson.description}
            </p>
          ) : null}
        </header>

        {parts.hasVideo ? <VideoLessonPlayer lesson={lesson} embedded /> : null}

        {parts.hasText ? <TextLessonViewer lesson={lesson} embedded /> : null}

        {parts.hasPdf ? (
          <div className="h-[80vh] min-h-[480px] shrink-0">
            <Suspense fallback={<FileLoadingState label={t.viewers.loadingPdf} />}>
              <PdfViewer lesson={lesson} embedded />
            </Suspense>
          </div>
        ) : null}

        {parts.hasOtherFile ? (
          <div className="shrink-0 rounded-2xl border border-slate-200 bg-white">
            <UnsupportedFileViewer lesson={lesson} />
          </div>
        ) : null}

        {empty ? <UnsupportedFileViewer lesson={lesson} /> : null}
      </div>
    </div>
  );
}
