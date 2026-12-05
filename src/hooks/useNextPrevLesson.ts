import { useMemo } from 'react';
import type { CourseStructure } from '@/types/course';
import type { Lesson } from '@/types/lesson';
import { getOrderedLessons } from '@/lib/courses/orderLessons';

export { getOrderedLessons };

export interface NeighborLessons {
  previous: Lesson | null;
  next: Lesson | null;
  ordered: Lesson[];
}

export function useNextPrevLesson(
  structure: CourseStructure | null | undefined,
  currentLessonId: string | undefined,
): NeighborLessons {
  return useMemo(() => {
    if (!structure || !currentLessonId) {
      return { previous: null, next: null, ordered: [] };
    }
    const ordered = getOrderedLessons(structure);
    const idx = ordered.findIndex((l) => l.id === currentLessonId);
    return {
      ordered,
      previous: idx > 0 ? ordered[idx - 1] : null,
      next: idx >= 0 && idx < ordered.length - 1 ? ordered[idx + 1] : null,
    };
  }, [structure, currentLessonId]);
}
