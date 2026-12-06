import type {
  CourseStructure,
  PublishedCatalogRow,
  PublishedCourseSummary,
} from '@/types/course';
import type { Lesson } from '@/types/lesson';
import type { UserRole } from '@/types/auth';
import {
  getStructureBySlug,
  listAllStructures,
} from '@/data/courseCatalogMockStore';
import { listEnrolledCourseIdsForUser } from '@/data/enrollmentsMockStore';
import { randomDelay } from '@/lib/utils/time';
import { getOrderedLessons } from '@/lib/courses/orderLessons';
import { env } from '@/config/env';
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase/client';
import {
  fetchCourseOutline,
  fetchCourseStructureBySlug,
  fetchFirstLessonIdFromSupabase,
  fetchLessonByIdFromSupabase,
  listPublishedCatalogFromSupabase,
  parseCourseLanguage,
  resolveAulaGateFromSupabase,
} from '@/lib/courses/coursesSupabaseRead';

/**
 * Course repository (read path). Backed by the multi-course mock catalog store.
 *
 * When Supabase is connected, replace the bodies with real queries. The public
 * signatures stay the same.
 */

function studentHasAccessToCourse(
  userId: string,
  course: { id: string; is_free: boolean },
): boolean {
  if (course.is_free) return true;
  return listEnrolledCourseIdsForUser(userId).includes(course.id);
}

export const coursesRepo = {
  async listPublishedSummaries(): Promise<PublishedCourseSummary[]> {
    const sb = getSupabase();
    if (isSupabaseConfigured() && env.useSupabaseData && sb) {
      const { data, error } = await sb
        .from('courses')
        .select(
          'id, slug, title, short_description, cover_image_url, lesson_count, category, level, language, is_free, is_featured, published_at',
        )
        .eq('status', 'published')
        .order('title');
      if (error) throw error;
      return (data ?? []).map((row) => ({
        id: row.id as string,
        slug: row.slug as string,
        title: row.title as string,
        short_description: (row.short_description as string) ?? '',
        cover_image_url: (row.cover_image_url as string) ?? '',
        lessonCount: Number(row.lesson_count ?? 0),
        category: (row.category as string) ?? undefined,
        level: (row.level as PublishedCourseSummary['level']) ?? undefined,
        language: parseCourseLanguage(row.language),
        is_free: row.is_free as boolean | undefined,
        is_featured: row.is_featured as boolean | undefined,
        published_at: (row.published_at as string) ?? undefined,
      }));
    }

    await randomDelay(80, 160);
    return listAllStructures()
      .filter((s) => s.course.status === 'published')
      .map((s) => ({
        id: s.course.id,
        slug: s.course.slug,
        title: s.course.title,
        short_description: s.course.short_description,
        cover_image_url: s.course.cover_image_url,
        lessonCount: s.lessons.length,
        category: s.course.category,
        level: s.course.level,
        language: s.course.language,
        is_free: s.course.is_free,
        is_featured: s.course.is_featured,
        published_at: s.course.published_at,
      }))
      .sort((a, b) => a.title.localeCompare(b.title, 'es'));
  },

  /**
   * Cursos publicados con `is_featured = true`. Usado por la homepage (FR-001).
   * Si ninguno está marcado como destacado, devuelve los publicados (gratis
   * primero) para que la portada nunca se vea vacía.
   * Si Supabase no está conectado, filtra el store local.
   */
  async listFeaturedSummaries(limit = 6): Promise<PublishedCourseSummary[]> {
    const all = await this.listPublishedSummaries();
    const featured = all.filter((c) => c.is_featured === true);
    const list = featured.length
      ? featured
      : [...all].sort((a, b) => Number(b.is_free === true) - Number(a.is_free === true));
    return list.slice(0, Math.max(0, limit));
  },

  /** Catálogo publicado con `hasAccess` para el aula; accesibles primero, luego por título. */
  async listPublishedCatalogForUser(args: {
    userId: string;
    role: UserRole;
  }): Promise<PublishedCatalogRow[]> {
    const sb = getSupabase();
    if (isSupabaseConfigured() && env.useSupabaseData && sb) {
      return listPublishedCatalogFromSupabase(sb, args);
    }

    await randomDelay(80, 160);
    const isElevated = args.role === 'course_admin' || args.role === 'superadmin';
    const rows: PublishedCatalogRow[] = listAllStructures()
      .filter((s) => s.course.status === 'published')
      .map((s) => {
        const summary: PublishedCourseSummary = {
          id: s.course.id,
          slug: s.course.slug,
          title: s.course.title,
          short_description: s.course.short_description,
          cover_image_url: s.course.cover_image_url,
          lessonCount: s.lessons.length,
          category: s.course.category,
          level: s.course.level,
          language: s.course.language,
          is_free: s.course.is_free,
          is_featured: s.course.is_featured,
          published_at: s.course.published_at,
        };
        const hasAccess =
          isElevated || studentHasAccessToCourse(args.userId, s.course);
        return { ...summary, hasAccess };
      });
    rows.sort((a, b) => {
      if (a.hasAccess !== b.hasAccess) return a.hasAccess ? -1 : 1;
      return a.title.localeCompare(b.title, 'es');
    });
    return rows;
  },

  /**
   * Control de acceso al aula por slug.
   * - Admin/superadmin: siempre `allow` si el curso existe (incl. borrador, vista previa).
   * - Student/visitor: `not_found` si no hay curso o no está publicado; `forbidden` si publicado sin acceso.
   */
  async resolveAulaGate(args: {
    userId: string;
    role: UserRole;
    courseSlug: string;
  }): Promise<AulaGateResult> {
    const sb = getSupabase();
    if (isSupabaseConfigured() && env.useSupabaseData && sb) {
      return resolveAulaGateFromSupabase(sb, args);
    }

    await randomDelay(40, 100);
    const structure = getStructureBySlug(args.courseSlug);
    if (!structure) return 'not_found';
    if (args.role === 'course_admin' || args.role === 'superadmin') {
      return 'allow';
    }
    if (structure.course.status !== 'published') return 'not_found';
    if (!studentHasAccessToCourse(args.userId, structure.course)) {
      const hasPreview = structure.lessons.some(
        (l) => l.is_preview && l.status === 'published',
      );
      return hasPreview ? 'preview' : 'forbidden';
    }
    return 'allow';
  },

  /**
   * Temario público: todas las lecciones publicadas (solo título, tipo,
   * duración y ubicación), aunque el visitante no tenga acceso al curso.
   */
  async getCourseOutline(slug: string): Promise<Lesson[]> {
    const sb = getSupabase();
    if (isSupabaseConfigured() && env.useSupabaseData && sb) {
      return fetchCourseOutline(sb, slug);
    }
    await randomDelay(60, 140);
    const structure = getStructureBySlug(slug);
    if (!structure || structure.course.status !== 'published') return [];
    return structure.lessons
      .filter((l) => l.status === 'published')
      .map((l) => ({ ...l }));
  },

  async getCourseStructureBySlug(
    slug: string,
  ): Promise<CourseStructure | null> {
    const sb = getSupabase();
    if (isSupabaseConfigured() && env.useSupabaseData && sb) {
      const structure = await fetchCourseStructureBySlug(sb, slug);
      return structure ? cloneStructure(structure) : null;
    }

    await randomDelay();
    const structure = getStructureBySlug(slug);
    return structure ? cloneStructure(structure) : null;
  },

  async getLessonById(args: {
    courseSlug: string;
    lessonId: string;
  }): Promise<{
    structure: CourseStructure;
    lesson: Lesson;
  } | null> {
    const sb = getSupabase();
    if (isSupabaseConfigured() && env.useSupabaseData && sb) {
      const result = await fetchLessonByIdFromSupabase(sb, args);
      if (!result) return null;
      return {
        structure: cloneStructure(result.structure),
        lesson: { ...result.lesson },
      };
    }

    await randomDelay();
    const structure = getStructureBySlug(args.courseSlug);
    if (!structure) return null;
    const lesson = structure.lessons.find((l) => l.id === args.lessonId);
    if (!lesson) return null;
    return {
      structure: cloneStructure(structure),
      lesson: { ...lesson },
    };
  },

  async getFirstLessonId(courseSlug: string): Promise<string | null> {
    const sb = getSupabase();
    if (isSupabaseConfigured() && env.useSupabaseData && sb) {
      return fetchFirstLessonIdFromSupabase(sb, courseSlug);
    }

    await randomDelay(100, 200);
    const structure = getStructureBySlug(courseSlug);
    if (!structure || structure.lessons.length === 0) return null;
    return getOrderedLessons(structure)[0]?.id ?? null;
  },
};

/** `preview`: sin acceso al curso, pero puede ver sus lecciones de muestra. */
export type AulaGateResult = 'allow' | 'not_found' | 'forbidden' | 'preview';

function cloneStructure(s: CourseStructure): CourseStructure {
  return {
    course: { ...s.course },
    modules: s.modules.map((m) => ({ ...m })),
    sections: s.sections.map((sec) => ({ ...sec })),
    lessons: s.lessons.map((l) => ({ ...l })),
  };
}
