import type { CourseStructure } from '@/types/course';
import type { Lesson } from '@/types/lesson';

/**
 * Orden real de las lecciones tal como las ve el alumno: en cursos lineales por
 * `order_index`; en modulares por capítulo, luego sección y luego `order_index`.
 * Es la fuente única de orden para el aula, el temario público, "primera
 * lección" y "Continuar".
 */
export function getOrderedLessons(structure: CourseStructure): Lesson[] {
  const { lessons, modules, sections } = structure;

  if (structure.course.structure_type === 'linear') {
    return [...lessons].sort((a, b) => a.order_index - b.order_index);
  }

  const moduleOrder = new Map(
    [...modules]
      .sort((a, b) => a.order_index - b.order_index)
      .map((m, i) => [m.id, i]),
  );

  const sectionOrder = new Map(
    [...sections]
      .sort((a, b) => a.order_index - b.order_index)
      .map((s, i) => [s.id, i]),
  );

  return [...lessons].sort((a, b) => {
    const ma = a.module_id ? (moduleOrder.get(a.module_id) ?? 0) : 0;
    const mb = b.module_id ? (moduleOrder.get(b.module_id) ?? 0) : 0;
    if (ma !== mb) return ma - mb;
    const sa = a.section_id ? (sectionOrder.get(a.section_id) ?? 0) : 0;
    const sb = b.section_id ? (sectionOrder.get(b.section_id) ?? 0) : 0;
    if (sa !== sb) return sa - sb;
    return a.order_index - b.order_index;
  });
}
