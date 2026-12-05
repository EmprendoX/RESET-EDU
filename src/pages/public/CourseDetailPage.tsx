import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowRight,
  FileStack,
  FileText,
  Film,
  ListChecks,
  Lock,
  PlayCircle,
  type LucideIcon,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { coursesRepo } from '@/lib/courses/coursesRepo';
import { getOrderedLessons } from '@/lib/courses/orderLessons';
import { queryKeys } from '@/hooks/queryKeys';
import { buildLoginUrl } from '@/lib/auth/loginRedirect';
import { buildAccessRequestUrl, formatPrice } from '@/config/brand';
import { formatMinutes } from '@/lib/utils/format';
import { Button } from '@/components/ui/Button';
import { FullScreenSpinner } from '@/components/common';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { PublicSiteHeader } from '@/components/public/PublicSiteHeader';
import { isSupabaseConfigured } from '@/lib/supabase/client';
import type { CourseStructure } from '@/types/course';
import type { FileType, Lesson } from '@/types/lesson';
import { useI18n } from '@/i18n';

const TYPE_ICONS: Record<FileType, LucideIcon> = {
  pdf: FileText,
  video: Film,
  pptx: FileText,
  text: FileText,
  mixed: FileStack,
  unsupported: FileText,
  quiz: ListChecks,
};

export function CourseDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { user, isAuthenticated, authReady } = useAuth();
  const { t } = useI18n();

  const structureQuery = useQuery({
    queryKey: queryKeys.course.structureBySlug(slug ?? ''),
    queryFn: () => coursesRepo.getCourseStructureBySlug(slug!),
    enabled: Boolean(slug) && authReady,
  });

  // Temario completo (sin contenido), visible aunque no haya acceso.
  const outlineQuery = useQuery({
    queryKey: ['course', 'outline', slug ?? ''],
    queryFn: () => coursesRepo.getCourseOutline(slug!),
    enabled: Boolean(slug) && authReady,
  });

  const accessQuery = useQuery({
    queryKey: [...queryKeys.catalog.rowsForUser(user.id, user.role), slug],
    queryFn: async () => {
      const rows = await coursesRepo.listPublishedCatalogForUser({
        userId: user.id,
        role: user.role,
      });
      return rows.find((r) => r.slug === slug) ?? null;
    },
    enabled: authReady && Boolean(slug),
  });

  const lessons = useMemo(() => {
    const s = structureQuery.data;
    if (!s) return [];
    // Si el temario público falla, usamos lo que el alumno puede leer.
    const all = outlineQuery.data?.length ? outlineQuery.data : s.lessons;
    return getOrderedLessons({ ...s, lessons: all });
  }, [structureQuery.data, outlineQuery.data]);

  if (!slug) {
    return (
      <>
        <PublicSiteHeader />
        <div className="mx-auto max-w-3xl px-4 py-10">
          <ErrorState title={t.courseDetail.notSpecified} />
        </div>
      </>
    );
  }

  if (!authReady) {
    return (
      <>
        <PublicSiteHeader />
        <FullScreenSpinner />
      </>
    );
  }

  if (structureQuery.isPending || accessQuery.isPending || outlineQuery.isPending) {
    return (
      <>
        <PublicSiteHeader />
        <div className="mx-auto max-w-3xl px-4 py-10">
          <LoadingSkeleton variant="sidebar" rows={6} />
        </div>
      </>
    );
  }

  if (structureQuery.isError || !structureQuery.data) {
    return (
      <>
        <PublicSiteHeader />
        <div className="mx-auto max-w-3xl px-4 py-10">
          <ErrorState
            title={t.courseDetail.notFoundTitle}
            description={t.courseDetail.notFoundDescription}
          />
        </div>
      </>
    );
  }

  const structure = structureQuery.data;
  const course = structure.course;
  const hasAccess = accessQuery.data?.hasAccess ?? false;
  const isFree = course.is_free;
  const supabaseMode = isSupabaseConfigured();

  const previewLessons = lessons.filter((l) => l.is_preview);
  const firstPreview = previewLessons[0];
  const totalMinutes = lessons.reduce((n, l) => n + (l.duration_minutes || 0), 0);
  const quizCount = lessons.filter((l) => l.file_type === 'quiz').length;

  const here = `/cursos/${slug}`;
  const loginHref = buildLoginUrl(here, '');
  const signupHref = `${buildLoginUrl(`/aprender/${slug}`, '')}&registro=1`;
  const previewHref = firstPreview ? `/aprender/${slug}/${firstPreview.id}` : null;
  const previewLoginHref = previewHref
    ? `${buildLoginUrl(previewHref, '')}&registro=1`
    : null;
  const requestUrl = buildAccessRequestUrl(course.title);

  /** Lección clicable desde el temario (acceso total o muestra). */
  function lessonHref(lesson: Lesson): string | null {
    if (!isAuthenticated && supabaseMode) return null;
    if (hasAccess || lesson.is_preview) return `/aprender/${slug}/${lesson.id}`;
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-50/80">
      <PublicSiteHeader />
      <main className="mx-auto max-w-3xl space-y-8 px-4 py-8">
        <nav className="flex flex-wrap items-center gap-1 text-xs text-slate-500">
          <Link to="/" className="hover:text-slate-800">
            {t.common.home}
          </Link>
          <span className="text-slate-400">/</span>
          <Link to="/cursos" className="hover:text-slate-800">
            {t.common.courses}
          </Link>
          <span className="text-slate-400">/</span>
          <span className="truncate text-slate-800">{course.title}</span>
        </nav>

        <header className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {course.cover_image_url ? (
            <div
              className="h-48 bg-slate-100 bg-cover bg-center md:h-56"
              style={{ backgroundImage: `url(${course.cover_image_url})` }}
              role="img"
              aria-label={t.courseDetail.coverAlt(course.title)}
            />
          ) : (
            <div className="h-24 bg-gradient-to-r from-brand-600 to-brand-400" />
          )}
          <div className="space-y-4 p-6">
            <div className="flex flex-wrap gap-2">
              {course.category ? (
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                  {course.category}
                </span>
              ) : null}
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                {t.levels[course.level] ?? course.level}
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                {t.language.courseIn[course.language]}
              </span>
              {isFree ? (
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200/80">
                  {t.common.free}
                </span>
              ) : (
                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-900 ring-1 ring-amber-200/80">
                  {course.price != null ? formatPrice(course.price) : t.common.paid}
                </span>
              )}
            </div>

            <h1 className="text-balance text-2xl font-bold text-slate-900 md:text-3xl">
              {course.title}
            </h1>
            {course.short_description ? (
              <p className="text-base leading-relaxed text-slate-600">
                {course.short_description}
              </p>
            ) : null}

            <p className="text-sm text-slate-500">
              {t.common.lessons(lessons.length)}
              {totalMinutes > 0 ? ` · ${formatMinutes(totalMinutes)}` : ''}
              {quizCount > 0 ? ` · ${t.common.quizzes(quizCount)}` : ''}
            </p>

            <div className="pt-1">
              {hasAccess ? (
                !isAuthenticated && supabaseMode ? (
                  <div className="flex flex-wrap gap-2">
                    <Link to={signupHref}>
                      <Button variant="primary">
                        {t.courseDetail.signupAndStart}
                      </Button>
                    </Link>
                    <Link to={loginHref}>
                      <Button variant="outline">
                        {t.courseDetail.haveAccount}
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <Link to={`/aprender/${slug}`}>
                    <Button variant="primary">
                      {t.courseDetail.goToClassroom}
                      <ArrowRight className="ml-1 h-4 w-4" aria-hidden />
                    </Button>
                  </Link>
                )
              ) : (
                <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="flex gap-2 text-sm text-slate-700">
                    <Lock className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" aria-hidden />
                    <span>
                      {t.courseDetail.requiresAccess}{' '}
                      {requestUrl
                        ? t.courseDetail.requestIt
                        : t.courseDetail.askTeam}{' '}
                      {t.courseDetail.alreadyHaveIt}
                    </span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {requestUrl ? (
                      <a href={requestUrl} target="_blank" rel="noreferrer">
                        <Button variant="primary">
                          {t.courseDetail.requestAccess}
                        </Button>
                      </a>
                    ) : null}
                    {previewHref ? (
                      <Link
                        to={
                          !isAuthenticated && supabaseMode
                            ? previewLoginHref!
                            : previewHref
                        }
                      >
                        <Button variant="outline" leftIcon={<PlayCircle className="h-4 w-4" />}>
                          {t.courseDetail.seeFreePreview}
                        </Button>
                      </Link>
                    ) : null}
                    {!isAuthenticated && supabaseMode ? (
                      <Link to={loginHref}>
                        <Button variant="ghost">
                          {t.courseDetail.signIn}
                        </Button>
                      </Link>
                    ) : null}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {course.description && course.description !== course.short_description ? (
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">
              {t.courseDetail.about}
            </h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {course.description}
            </p>
          </section>
        ) : null}

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">
            {t.courseDetail.syllabus}
          </h2>
          {lessons.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">
              {t.courseDetail.syllabusSoon}
            </p>
          ) : (
            <OutlineList
              structure={structure}
              lessons={lessons}
              hasAccess={hasAccess}
              lessonHref={lessonHref}
            />
          )}
        </section>
      </main>
    </div>
  );
}

function OutlineList({
  structure,
  lessons,
  hasAccess,
  lessonHref,
}: {
  structure: CourseStructure;
  lessons: Lesson[];
  hasAccess: boolean;
  lessonHref: (l: Lesson) => string | null;
}) {
  const { t } = useI18n();
  const numbered = lessons.map((l, i) => ({ lesson: l, n: i + 1 }));
  const modular =
    structure.course.structure_type === 'modular' && structure.modules.length > 0;

  if (!modular) {
    return (
      <ol className="mt-4 space-y-2">
        {numbered.map(({ lesson, n }) => (
          <OutlineRow
            key={lesson.id}
            lesson={lesson}
            n={n}
            hasAccess={hasAccess}
            href={lessonHref(lesson)}
          />
        ))}
      </ol>
    );
  }

  const modules = [...structure.modules].sort((a, b) => a.order_index - b.order_index);
  const groups = modules
    .map((m) => ({
      id: m.id,
      title: m.title,
      items: numbered.filter((x) => x.lesson.module_id === m.id),
    }))
    .filter((g) => g.items.length > 0);
  const known = new Set(modules.map((m) => m.id));
  const loose = numbered.filter(
    (x) => !x.lesson.module_id || !known.has(x.lesson.module_id),
  );
  if (loose.length > 0) {
    groups.push({
      id: '__loose',
      title: t.courseDetail.otherLessons,
      items: loose,
    });
  }

  return (
    <div className="mt-4 space-y-5">
      {groups.map((g) => (
        <div key={g.id}>
          <h3 className="text-sm font-semibold text-slate-800">{g.title}</h3>
          <ol className="mt-2 space-y-2">
            {g.items.map(({ lesson, n }) => (
              <OutlineRow
                key={lesson.id}
                lesson={lesson}
                n={n}
                hasAccess={hasAccess}
                href={lessonHref(lesson)}
              />
            ))}
          </ol>
        </div>
      ))}
    </div>
  );
}

function OutlineRow({
  lesson,
  n,
  hasAccess,
  href,
}: {
  lesson: Lesson;
  n: number;
  hasAccess: boolean;
  href: string | null;
}) {
  const { t } = useI18n();
  const Icon = TYPE_ICONS[lesson.file_type] ?? TYPE_ICONS.text;
  const typeLabel =
    t.courseDetail.lessonTypes[lesson.file_type] ??
    t.courseDetail.lessonTypes.text;
  const content = (
    <>
      <span className="flex min-w-0 items-start gap-2 text-slate-800">
        <span className="w-6 shrink-0 text-right tabular-nums text-slate-400">
          {n}.
        </span>
        <span className="min-w-0">{lesson.title}</span>
      </span>
      <span className="flex shrink-0 items-center gap-2 text-xs text-slate-500">
        {lesson.is_preview && !hasAccess ? (
          <span className="rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold uppercase text-emerald-800 ring-1 ring-emerald-200">
            {t.courseDetail.freePreview}
          </span>
        ) : null}
        <span className="hidden items-center gap-1 sm:inline-flex">
          <Icon className="h-3.5 w-3.5" aria-hidden />
          {typeLabel}
        </span>
        {lesson.duration_minutes > 0 ? (
          <span className="tabular-nums">{formatMinutes(lesson.duration_minutes)}</span>
        ) : null}
        {!hasAccess && !lesson.is_preview ? (
          <Lock className="h-3.5 w-3.5 text-slate-400" aria-label={t.courseDetail.requiresAccessAria} />
        ) : null}
      </span>
    </>
  );
  const cls =
    'flex items-start justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50/50 px-3 py-2 text-sm';
  return (
    <li>
      {href ? (
        <Link
          to={href}
          className={`${cls} focus-ring transition hover:border-brand-200 hover:bg-brand-50/40`}
        >
          {content}
        </Link>
      ) : (
        <div className={cls}>{content}</div>
      )}
    </li>
  );
}
