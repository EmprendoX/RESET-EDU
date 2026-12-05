import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { CourseStructure } from '@/types/course';
import { Button } from '@/components/ui/Button';
import { adminCoursesRepo } from '@/lib/courses/adminCoursesRepo';
import {
  validateCoursePublish,
  validateCoursePublishSupabase,
} from '@/lib/admin/publishValidation';
import { queryKeys } from '@/hooks/queryKeys';
import { env } from '@/config/env';
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase/client';

interface Props {
  courseId: string;
  structure: CourseStructure | null | undefined;
}

function publishPreviewFingerprint(s: CourseStructure): string {
  return [
    s.course.title,
    s.course.slug,
    s.course.short_description,
    s.course.structure_type,
    s.modules.map((m) => `${m.id}:${m.title}`).join('|'),
    s.sections.map((sec) => `${sec.id}:${sec.module_id}`).join('|'),
    s.lessons
      .map((l) =>
        [l.id, l.module_id ?? '', l.section_id ?? '', l.title].join(':'),
      )
      .join('|'),
  ].join('¦');
}

export function PublishBar({ courseId, structure }: Props) {
  const qc = useQueryClient();
  const sb = getSupabase();
  const useRemote = Boolean(
    isSupabaseConfigured() && env.useSupabaseData && sb,
  );
  const previewQuery = useQuery({
    queryKey: [
      ...queryKeys.admin.course(courseId),
      'publish-preview',
      useRemote,
      structure ? publishPreviewFingerprint(structure) : '',
    ],
    queryFn: async () => {
      if (!structure) return [];
      if (useRemote && sb) {
        return validateCoursePublishSupabase(sb, structure);
      }
      return validateCoursePublish(structure);
    },
    enabled: Boolean(structure),
  });
  const previewIssues = previewQuery.data ?? [];
  const errors = previewIssues.filter((i) => i.severity === 'error');

  const publishMutation = useMutation({
    mutationFn: () => adminCoursesRepo.publishCourse(courseId),
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: queryKeys.admin.courses() });
      qc.invalidateQueries({ queryKey: queryKeys.admin.course(courseId) });
      if (res.structure?.course.slug) {
        qc.invalidateQueries({
          queryKey: queryKeys.course.structureBySlug(res.structure.course.slug),
        });
      }
    },
  });

  const draftMutation = useMutation({
    mutationFn: () => adminCoursesRepo.setCourseStatus(courseId, 'draft'),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.admin.courses() });
      qc.invalidateQueries({ queryKey: queryKeys.admin.course(courseId) });
      if (structure?.course.slug) {
        qc.invalidateQueries({
          queryKey: queryKeys.course.structureBySlug(structure.course.slug),
        });
      }
    },
  });

  const status = structure?.course.status;
  const isPublished = status === 'published';

  return (
    <div className="surface-panel space-y-3 p-4">
      <p className="text-sm text-slate-700">
        <span className="font-semibold">Estado: </span>
        {isPublished ? (
          <span className="text-emerald-700">
            Publicado — los alumnos ya lo ven en el catálogo.
          </span>
        ) : status === 'archived' ? (
          <span className="text-slate-600">Archivado — no aparece en el catálogo.</span>
        ) : (
          <span className="text-amber-700">
            Borrador — los alumnos todavía no lo ven.
          </span>
        )}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          loading={publishMutation.isPending}
          disabled={
            !structure ||
            previewQuery.isFetching ||
            previewQuery.isPending ||
            errors.length > 0
          }
          onClick={() => publishMutation.mutate()}
        >
          {isPublished ? 'Actualizar publicación' : 'Publicar curso'}
        </Button>
        <Button
          size="sm"
          variant="outline"
          loading={draftMutation.isPending}
          disabled={!isPublished}
          onClick={() => {
            if (
              window.confirm(
                'Al pasarlo a borrador, los alumnos dejarán de ver el curso. ¿Continuar?',
              )
            ) {
              draftMutation.mutate();
            }
          }}
        >
          Pasar a borrador
        </Button>
      </div>
      {previewIssues.length > 0 ? (
        <ul className="space-y-1 text-xs">
          {previewIssues.map((issue) => (
            <li
              key={`${issue.code}-${issue.message}`}
              className={
                issue.severity === 'error'
                  ? 'text-rose-600'
                  : 'text-amber-700'
              }
            >
              {issue.severity === 'error' ? 'Error: ' : 'Aviso: '}
              {issue.message}
            </li>
          ))}
        </ul>
      ) : previewQuery.isFetching || previewQuery.isPending ? (
        <p className="text-xs text-slate-500">Comprobando requisitos…</p>
      ) : (
        <p className="text-xs text-slate-500">
          Todo listo para publicar.
        </p>
      )}
      {publishMutation.isError ? (
        <p className="text-xs text-rose-600">No se pudo publicar.</p>
      ) : null}
      {publishMutation.data && !publishMutation.data.ok ? (
        <p className="text-xs text-rose-600">
          Corrige los errores antes de publicar.
        </p>
      ) : null}
    </div>
  );
}
