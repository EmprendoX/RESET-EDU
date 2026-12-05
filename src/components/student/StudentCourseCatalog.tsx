import { Link } from 'react-router-dom';
import { ArrowRight, Lock, Sparkles } from 'lucide-react';
import type { PublishedCatalogRow } from '@/types/course';
import { cn } from '@/lib/utils/cn';
import { useI18n } from '@/i18n';
import { CourseLanguageBadge } from '@/components/public/CourseLanguageBadge';

export type CourseCatalogRow = PublishedCatalogRow & {
  progressPercent: number;
  completedLessons: number;
  continueLessonId: string | null;
};

function CourseCatalogCard({
  row,
  isAuthenticated,
}: {
  row: CourseCatalogRow;
  isAuthenticated: boolean;
}) {
  const { t } = useI18n();
  const href =
    row.continueLessonId != null
      ? `/aprender/${row.slug}/${row.continueLessonId}`
      : `/aprender/${row.slug}`;
  const notStarted = row.completedLessons === 0 && row.progressPercent === 0;

  return (
    <li
      className={cn(
        'surface-panel relative flex flex-col overflow-hidden rounded-2xl border bg-white shadow-sm transition',
        row.hasAccess
          ? 'border-slate-200/90 hover:border-brand-200 hover:shadow-md'
          : 'border-slate-200/80',
      )}
    >
      <div
        className={cn(
          'relative h-32 bg-slate-100 bg-cover bg-center',
          !row.cover_image_url && 'flex items-center justify-center',
        )}
        style={
          row.cover_image_url
            ? { backgroundImage: `url(${row.cover_image_url})` }
            : undefined
        }
      >
        {!row.cover_image_url ? (
          <Sparkles className="h-9 w-9 text-slate-300" aria-hidden />
        ) : null}
        {!row.hasAccess ? (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-amber-900 shadow-sm ring-1 ring-amber-200/80">
            <Lock className="h-3.5 w-3.5" aria-hidden />
            {t.common.premium}
          </span>
        ) : row.is_free ? (
          <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-emerald-800 shadow-sm ring-1 ring-emerald-200/80">
            {t.common.free}
          </span>
        ) : null}
        <CourseLanguageBadge
          language={row.language}
          className="absolute right-3 top-3"
        />
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <h3 className="font-semibold leading-snug text-slate-900">
            {row.title}
          </h3>
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
            {row.short_description || t.courseCard.noShortDescription}
          </p>
        </div>

        {row.hasAccess && isAuthenticated ? (
          <div className="mt-auto space-y-2.5">
            <div className="flex justify-between text-xs text-slate-500">
              <span>
                {t.courseCard.lessonsProgress(
                  row.completedLessons,
                  row.lessonCount,
                )}
              </span>
              <span className="font-medium tabular-nums text-slate-700">
                {row.progressPercent}%
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-brand-600 to-brand-500 transition-[width]"
                style={{ width: `${row.progressPercent}%` }}
              />
            </div>
            <Link
              to={href}
              className="focus-ring inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-3 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-700 active:bg-brand-800"
            >
              {notStarted ? t.courseCard.start : t.courseCard.continue}
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden />
            </Link>
          </div>
        ) : row.hasAccess ? (
          // Visitante sin sesión viendo un curso gratis: sin barra de progreso.
          <div className="mt-auto space-y-2">
            <p className="text-xs text-slate-500">
              {t.courseCard.lessonsFree(row.lessonCount)}
            </p>
            <Link
              to={`/cursos/${row.slug}`}
              className="focus-ring inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-3 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-700 active:bg-brand-800"
            >
              {t.courseCard.startFree}
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden />
            </Link>
          </div>
        ) : (
          <div className="mt-auto space-y-2">
            <p className="mb-1 text-xs leading-relaxed text-slate-500">
              {t.courseCard.paidHint}
            </p>
            <Link
              to={`/cursos/${row.slug}`}
              className="focus-ring inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-xl border border-brand-200 bg-white px-3 text-xs font-semibold text-brand-800 shadow-sm transition hover:bg-brand-50"
            >
              {t.courseCard.seeDetails}
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden />
            </Link>
          </div>
        )}
      </div>
    </li>
  );
}

export function StudentCourseCatalog({
  courses,
  isAuthenticated = true,
}: {
  courses: CourseCatalogRow[];
  /** `false` en el catálogo público sin sesión: sin progreso ni "Sigue aprendiendo". */
  isAuthenticated?: boolean;
}) {
  const { t } = useI18n();
  const yours = courses.filter((c) => c.hasAccess);
  const locked = courses.filter((c) => !c.hasAccess);

  if (courses.length === 0) {
    return null;
  }

  return (
    <div className="space-y-10">
      {yours.length > 0 ? (
        <section className="space-y-4">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-600">
                {isAuthenticated ? t.courseCard.yoursEyebrow : t.courseCard.freeEyebrow}
              </p>
              <h2 className="text-xl font-bold tracking-tight text-slate-900">
                {isAuthenticated ? t.courseCard.yoursTitle : t.courseCard.freeTitle}
              </h2>
              <p className="mt-1 max-w-2xl text-sm text-slate-600">
                {isAuthenticated ? t.courseCard.yoursBody : t.courseCard.freeBody}
              </p>
            </div>
          </div>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {yours.map((row) => (
              <CourseCatalogCard
                key={row.id}
                row={row}
                isAuthenticated={isAuthenticated}
              />
            ))}
          </ul>
        </section>
      ) : null}

      {locked.length > 0 ? (
        <section className="space-y-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-amber-700">
              {t.courseCard.paidEyebrow}
            </p>
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              {t.courseCard.paidTitle}
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-slate-600">
              {t.courseCard.paidBody}
            </p>
          </div>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {locked.map((row) => (
              <CourseCatalogCard
                key={row.id}
                row={row}
                isAuthenticated={isAuthenticated}
              />
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
