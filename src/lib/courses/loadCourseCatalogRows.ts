import { coursesRepo } from '@/lib/courses/coursesRepo';
import { getOrderedLessons } from '@/lib/courses/orderLessons';
import { progressRepo } from '@/lib/progress/progressRepo';
import { computeCoursePercentage } from '@/hooks/useLessonProgress';
import type { CourseCatalogRow } from '@/components/student/StudentCourseCatalog';
import type { UserRole } from '@/types/auth';

/**
 * Catálogo del alumno con progreso (dashboard y /cursos autenticado).
 */
export async function loadCourseCatalogRows(
  userId: string,
  role: UserRole,
): Promise<CourseCatalogRow[]> {
  const summaries = await coursesRepo.listPublishedCatalogForUser({
    userId,
    role,
  });

  const courses: CourseCatalogRow[] = await Promise.all(
    summaries.map(async (c) => {
      // Visitantes sin sesión no tienen progreso: evitamos consultas inútiles.
      if (!c.hasAccess || role === 'visitor') {
        return {
          ...c,
          progressPercent: 0,
          completedLessons: 0,
          continueLessonId: null,
        };
      }
      const [progressList, lastOpened, structure] = await Promise.all([
        progressRepo.listForCourse(c.id),
        progressRepo.getLastOpenedLessonId(c.id),
        // Si falla la estructura, el catálogo sigue mostrándose con el conteo
        // del curso (comportamiento anterior) en vez de romper el dashboard.
        coursesRepo.getCourseStructureBySlug(c.slug).catch(() => null),
      ]);
      // Solo cuentan las lecciones que el alumno puede ver hoy: si el admin
      // despublica una lección ya completada, no debe inflar el progreso ni
      // ser destino de "Continuar".
      const ordered = structure ? getOrderedLessons(structure) : [];
      const visibleIds = new Set(ordered.map((l) => l.id));
      const totalLessons = structure ? ordered.length : c.lessonCount;
      const completed = progressList.filter(
        (p) =>
          p.status === 'completed' &&
          (!structure || visibleIds.has(p.lesson_id)),
      ).length;
      const progressPercent = computeCoursePercentage(totalLessons, completed);
      let continueLessonId =
        lastOpened && (!structure || visibleIds.has(lastOpened))
          ? lastOpened
          : null;
      if (!continueLessonId) {
        continueLessonId = structure
          ? (ordered[0]?.id ?? null)
          : await coursesRepo.getFirstLessonId(c.slug);
      }
      return {
        ...c,
        progressPercent,
        completedLessons: completed,
        continueLessonId,
      };
    }),
  );

  return courses;
}
