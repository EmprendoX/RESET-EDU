import type { SupabaseClient } from '@supabase/supabase-js';
import type { CourseStructure } from '@/types/course';
import type { PublishValidationIssue } from '@/types/admin';
import { slugExists } from '@/data/courseCatalogMockStore';
import { isSlugTaken } from '@/lib/courses/coursesSupabaseRead';

/** Reglas de publicación sin comprobar slug duplicado (mock o remoto). */
export function validateCoursePublishBase(
  structure: CourseStructure,
): PublishValidationIssue[] {
  const issues: PublishValidationIssue[] = [];
  const { course, modules, sections, lessons } = structure;

  if (!course.title.trim()) {
    issues.push({
      code: 'title_required',
      message: 'El curso necesita un título.',
      severity: 'error',
    });
  }

  if (!course.slug.trim()) {
    issues.push({
      code: 'slug_required',
      message: 'El slug es obligatorio.',
      severity: 'error',
    });
  }

  if (lessons.length === 0) {
    issues.push({
      code: 'no_lessons',
      message: 'Añade al menos una lección antes de publicar.',
      severity: 'error',
    });
  } else {
    // Los alumnos solo ven lecciones publicadas (RLS `lessons_select_access`).
    const drafts = lessons.filter((l) => l.status !== 'published');
    if (drafts.length === lessons.length) {
      issues.push({
        code: 'no_published_lessons',
        message:
          'Todas las lecciones están en borrador: los alumnos verían el curso vacío. Publica al menos una (Editar lección → Estado: Publicado).',
        severity: 'error',
      });
    } else if (drafts.length > 0) {
      issues.push({
        code: 'draft_lessons',
        message: `${drafts.length} ${
          drafts.length === 1 ? 'lección está' : 'lecciones están'
        } en borrador y los alumnos no ${
          drafts.length === 1 ? 'la verán' : 'las verán'
        }.`,
        severity: 'warning',
      });
    }
  }

  if (course.structure_type === 'modular') {
    for (const lesson of lessons) {
      if (!lesson.module_id) {
        issues.push({
          code: 'lesson_missing_module',
          message: `La lección "${lesson.title}" debe pertenecer a un capítulo en cursos modulares.`,
          severity: 'error',
        });
      }
    }

    const modulesWithSections = new Set(
      sections.map((s) => s.module_id),
    );

    for (const lesson of lessons) {
      if (!lesson.module_id) continue;
      if (modulesWithSections.has(lesson.module_id) && !lesson.section_id) {
        issues.push({
          code: 'lesson_missing_section',
          message: `La lección "${lesson.title}" debe estar en una sección porque su capítulo tiene secciones.`,
          severity: 'error',
        });
      }
    }

    if (modules.length === 0 && lessons.some((l) => l.module_id)) {
      issues.push({
        code: 'orphan_module_refs',
        message: 'Hay lecciones con capítulo inexistente.',
        severity: 'error',
      });
    }
  }

  if (!course.short_description.trim()) {
    issues.push({
      code: 'short_description_empty',
      message: 'Recomendamos una descripción corta para el catálogo.',
      severity: 'warning',
    });
  }

  return issues;
}

/** Validación síncrona (mock): slug duplicado vía `courseCatalogMockStore`. */
export function validateCoursePublish(structure: CourseStructure): PublishValidationIssue[] {
  const issues = validateCoursePublishBase(structure);
  const { course } = structure;
  if (course.slug.trim() && slugExists(course.slug, course.id)) {
    issues.push({
      code: 'slug_duplicate',
      message: 'Ya existe otro curso con este slug.',
      severity: 'error',
    });
  }
  return issues;
}

/** Validación con slug duplicado contra Supabase (excluye el curso actual). */
export async function validateCoursePublishSupabase(
  sb: SupabaseClient,
  structure: CourseStructure,
): Promise<PublishValidationIssue[]> {
  const issues = validateCoursePublishBase(structure);
  const { course } = structure;
  if (course.slug.trim()) {
    const taken = await isSlugTaken(sb, course.slug, course.id);
    if (taken) {
      issues.push({
        code: 'slug_duplicate',
        message: 'Ya existe otro curso con este slug.',
        severity: 'error',
      });
    }
  }
  return issues;
}
