import type { CourseLanguage } from '@/types/course';

/** Ordena poniendo primero los cursos del idioma de la página (sin cambiar el resto del orden). */
export function sortByLanguageFirst<T extends { language?: CourseLanguage }>(
  rows: T[],
  lang: CourseLanguage,
): T[] {
  return [...rows].sort((a, b) => {
    const am = (a.language ?? 'es') === lang ? 0 : 1;
    const bm = (b.language ?? 'es') === lang ? 0 : 1;
    return am - bm;
  });
}
