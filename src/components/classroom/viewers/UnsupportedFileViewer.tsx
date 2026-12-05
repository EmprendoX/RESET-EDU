import { FileQuestion } from 'lucide-react';
import type { Lesson } from '@/types/lesson';
import { Button } from '@/components/ui/Button';
import { useResolvedAssetUrl } from '@/hooks/useResolvedAssetUrl';
import { useI18n } from '@/i18n';

interface Props {
  lesson: Lesson;
}

export function UnsupportedFileViewer({ lesson }: Props) {
  const { t } = useI18n();
  const raw =
    lesson.file_url || lesson.pdf_url || lesson.video_url || '';
  const { url } = useResolvedAssetUrl(raw);
  return (
    <div
      role="alert"
      className="flex h-full min-h-[40vh] flex-col items-center justify-center gap-3 p-6 text-center"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
        <FileQuestion className="h-6 w-6" aria-hidden />
      </div>
      <div className="space-y-1">
        <h3 className="text-base font-semibold text-slate-800">
          {t.viewers.unsupportedTitle}
        </h3>
        <p className="text-balance max-w-prose text-sm text-slate-500">
          {t.viewers.unsupportedDescription}
        </p>
      </div>
      {url ? (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="pt-1"
        >
          <Button variant="outline">{t.viewers.openOriginal}</Button>
        </a>
      ) : null}
    </div>
  );
}
