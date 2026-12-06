import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { loadCourseCatalogRows } from '@/lib/courses/loadCourseCatalogRows';
import { queryKeys } from '@/hooks/queryKeys';
import { FullScreenSpinner } from '@/components/common';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import {
  StudentCourseCatalog,
  type CourseCatalogRow,
} from '@/components/student/StudentCourseCatalog';
import { PublicSiteHeader } from '@/components/public/PublicSiteHeader';
import { EmptyState } from '@/components/common/EmptyState';
import type { CourseLanguage, CourseLevel } from '@/types/course';
import { useI18n } from '@/i18n';
import { sortByLanguageFirst } from '@/lib/courses/sortByLanguage';

type SortKey = 'recommended' | 'newest' | 'title';
type AccessFilter = 'all' | 'free' | 'premium';
type LevelFilter = 'all' | CourseLevel;
type LanguageFilter = 'all' | CourseLanguage;

/**
 * FR-003 — Catálogo público con filtros: búsqueda, idioma del curso,
 * categoría, nivel, gratis/premium y orden. Por defecto muestra los cursos
 * en el idioma de la página. Filtros aplicados en cliente sobre las filas
 * devueltas por `loadCourseCatalogRows`.
 */
export function CourseCatalogPage() {
  const { user, authReady, isAuthenticated } = useAuth();
  const { t, lang, locale } = useI18n();

  const q = useQuery({
    queryKey: queryKeys.catalog.rowsForUser(user.id, user.role),
    queryFn: () => loadCourseCatalogRows(user.id, user.role),
    enabled: authReady,
  });

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('all');
  const [level, setLevel] = useState<LevelFilter>('all');
  const [access, setAccess] = useState<AccessFilter>('all');
  const [sort, setSort] = useState<SortKey>('recommended');
  // null = seguir el idioma de la página (hasta que el visitante elija otro).
  const [languageChoice, setLanguageChoice] = useState<LanguageFilter | null>(
    null,
  );
  // Si todavía no hay cursos en el idioma de la página, se muestran todos
  // para que el catálogo nunca aparezca vacío la primera vez.
  const rows = q.data ?? [];
  const pageLangHasCourses = rows.some((c) => (c.language ?? 'es') === lang);
  const language: LanguageFilter =
    languageChoice ?? (rows.length > 0 && !pageLangHasCourses ? 'all' : lang);

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const row of q.data ?? []) {
      if (row.category && row.category.trim()) set.add(row.category.trim());
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, locale));
  }, [q.data, locale]);

  const filtered = useMemo<CourseCatalogRow[]>(() => {
    const base = q.data ?? [];
    const term = search.trim().toLowerCase();
    const out = base.filter((c) => {
      if (term) {
        const hit =
          c.title.toLowerCase().includes(term) ||
          c.short_description.toLowerCase().includes(term) ||
          (c.category ?? '').toLowerCase().includes(term);
        if (!hit) return false;
      }
      if (language !== 'all' && (c.language ?? 'es') !== language) return false;
      if (category !== 'all' && c.category !== category) return false;
      if (level !== 'all' && c.level !== level) return false;
      if (access === 'free' && c.is_free !== true) return false;
      if (access === 'premium' && c.is_free !== false) return false;
      return true;
    });
    if (sort === 'recommended') {
      // Orden de loadCourseCatalogRows (acceso primero, luego título), con los
      // cursos del idioma de la página primero cuando se ven todos.
      return sortByLanguageFirst(out, lang);
    }
    const copy = [...out];
    if (sort === 'newest') {
      copy.sort((a, b) => {
        const ad = a.published_at ?? '';
        const bd = b.published_at ?? '';
        return bd.localeCompare(ad);
      });
    } else if (sort === 'title') {
      copy.sort((a, b) => a.title.localeCompare(b.title, locale));
    }
    return copy;
  }, [q.data, search, language, category, level, access, sort, lang, locale]);

  // ¿El único filtro que deja la lista vacía es el idioma?
  const onlyLanguageHides =
    filtered.length === 0 &&
    language !== 'all' &&
    (q.data ?? []).length > 0 &&
    !search.trim() &&
    category === 'all' &&
    level === 'all' &&
    access === 'all';

  if (!authReady) {
    return (
      <>
        <PublicSiteHeader />
        <FullScreenSpinner />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/80">
      <PublicSiteHeader />
      <main className="mx-auto max-w-5xl space-y-6 px-4 py-8">
        <nav className="flex flex-wrap items-center gap-1 text-xs text-slate-500">
          <Link to="/" className="hover:text-slate-800">
            {t.common.home}
          </Link>
          <span aria-hidden className="text-slate-400">
            /
          </span>
          <span className="text-slate-800">{t.common.courses}</span>
        </nav>

        <header>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {t.catalog.title}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {t.catalog.subtitle}
          </p>
        </header>

        <section
          aria-label={t.catalog.filtersLabel}
          className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:grid-cols-2 lg:grid-cols-5"
        >
          <label className="relative block sm:col-span-2 lg:col-span-5">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.catalog.searchPlaceholder}
              className="focus-ring h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 shadow-sm"
            />
          </label>
          <select
            value={language}
            onChange={(e) => setLanguageChoice(e.target.value as LanguageFilter)}
            className="focus-ring h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 shadow-sm"
            aria-label={t.catalog.languageLabel}
          >
            <option value="es">{t.catalog.languageOptions.es}</option>
            <option value="en">{t.catalog.languageOptions.en}</option>
            <option value="all">{t.catalog.languageOptions.all}</option>
          </select>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="focus-ring h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 shadow-sm"
            aria-label={t.catalog.categoryLabel}
          >
            <option value="all">{t.catalog.allCategories}</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value as LevelFilter)}
            className="focus-ring h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 shadow-sm"
            aria-label={t.catalog.levelLabel}
          >
            <option value="all">{t.catalog.allLevels}</option>
            <option value="beginner">{t.levels.beginner}</option>
            <option value="intermediate">{t.levels.intermediate}</option>
            <option value="advanced">{t.levels.advanced}</option>
          </select>
          <select
            value={access}
            onChange={(e) => setAccess(e.target.value as AccessFilter)}
            className="focus-ring h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 shadow-sm"
            aria-label={t.catalog.priceLabel}
          >
            <option value="all">{t.catalog.priceAll}</option>
            <option value="free">{t.catalog.priceFree}</option>
            <option value="premium">{t.catalog.pricePremium}</option>
          </select>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="focus-ring h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 shadow-sm"
            aria-label={t.catalog.sortLabel}
          >
            <option value="recommended">{t.catalog.sortRecommended}</option>
            <option value="newest">{t.catalog.sortNewest}</option>
            <option value="title">{t.catalog.sortTitle}</option>
          </select>
        </section>

        {q.isPending ? (
          <LoadingSkeleton variant="sidebar" rows={4} />
        ) : q.isError ? (
          <ErrorState
            title={t.catalog.loadError}
            onRetry={() => void q.refetch()}
          />
        ) : !q.data?.length ? (
          <EmptyState
            title={t.catalog.emptyTitle}
            description={t.catalog.emptyDescription}
          />
        ) : onlyLanguageHides ? (
          <EmptyState
            title={t.catalog.noCoursesInLanguage[language]}
            description={t.catalog.noCoursesInLanguageDescription}
            action={
              <button
                type="button"
                onClick={() => setLanguageChoice('all')}
                className="focus-ring inline-flex h-9 items-center rounded-lg bg-brand-600 px-3.5 text-sm font-medium text-white shadow-sm transition hover:bg-brand-700"
              >
                {t.catalog.seeAllLanguages}
              </button>
            }
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            title={t.catalog.noResultsTitle}
            description={t.catalog.noResultsDescription}
          />
        ) : (
          <StudentCourseCatalog
            courses={filtered}
            isAuthenticated={isAuthenticated}
          />
        )}
      </main>
    </div>
  );
}
