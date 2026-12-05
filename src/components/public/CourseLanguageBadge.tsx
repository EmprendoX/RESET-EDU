import type { CourseLanguage } from '@/types/course';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/utils/cn';

/** Etiqueta ES / EN con el idioma en el que está hecho un curso. */
export function CourseLanguageBadge({
  language,
  className,
}: {
  language: CourseLanguage | undefined;
  className?: string;
}) {
  const { t } = useI18n();
  const l = language ?? 'es';
  return (
    <span
      title={t.language.courseIn[l]}
      aria-label={t.language.courseIn[l]}
      className={cn(
        'inline-flex items-center rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-700 shadow-sm ring-1 ring-slate-200',
        className,
      )}
    >
      {l}
    </span>
  );
}

