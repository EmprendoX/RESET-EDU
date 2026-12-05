import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  ChevronDown,
  ChevronUp,
  Layers,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { adminCoursesRepo } from '@/lib/courses/adminCoursesRepo';
import { queryKeys } from '@/hooks/queryKeys';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { ErrorState } from '@/components/common/ErrorState';
import { EmptyState } from '@/components/common/EmptyState';
import { cn } from '@/lib/utils/cn';
import type { CourseModule, CourseSection, CourseStructure } from '@/types/course';
import type { Lesson } from '@/types/lesson';
import { LessonContentChips } from '@/components/admin/LessonContentChips';

const outlineLinkClass =
  'focus-ring inline-flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50';

const DELETE_LESSON_CONFIRM =
  '¿Eliminar esta lección? También se borra el progreso de los alumnos en ella. No se puede deshacer.';

function byOrder<T extends { order_index: number }>(a: T, b: T) {
  return a.order_index - b.order_index;
}

/** Pide un nombre al admin; devuelve null si cancela o lo deja vacío. */
function askName(label: string, current: string): string | null {
  const value = window.prompt(label, current);
  if (value === null) return null;
  const t = value.trim();
  return t ? t : null;
}

function swap<T>(arr: T[], idx: number, dir: -1 | 1): T[] | null {
  const next = idx + dir;
  if (next < 0 || next >= arr.length) return null;
  const copy = [...arr];
  const t = copy[idx]!;
  copy[idx] = copy[next]!;
  copy[next] = t;
  return copy;
}

interface ModuleGroup {
  mod: CourseModule;
  sections: { sec: CourseSection; lessons: Lesson[] }[];
  /** Lecciones del capítulo sin sección (o con una sección que no existe). */
  unsectioned: Lesson[];
}

interface ModularLayout {
  modules: ModuleGroup[];
  /** Lecciones sin capítulo (o con un capítulo que ya no existe). */
  orphans: Lesson[];
}

function buildModularLayout(structure: CourseStructure): ModularLayout {
  const modules = [...structure.modules].sort(byOrder);
  const moduleIds = new Set(modules.map((m) => m.id));
  const lessons = [...structure.lessons].sort(byOrder);

  const groups: ModuleGroup[] = modules.map((mod) => {
    const sections = structure.sections
      .filter((s) => s.module_id === mod.id)
      .sort(byOrder);
    const sectionIds = new Set(sections.map((s) => s.id));
    const moduleLessons = lessons.filter((l) => l.module_id === mod.id);
    return {
      mod,
      sections: sections.map((sec) => ({
        sec,
        lessons: moduleLessons.filter((l) => l.section_id === sec.id),
      })),
      unsectioned: moduleLessons.filter(
        (l) => !l.section_id || !sectionIds.has(l.section_id),
      ),
    };
  });

  return {
    modules: groups,
    orphans: lessons.filter((l) => !l.module_id || !moduleIds.has(l.module_id)),
  };
}

/** Orden completo de lecciones tal como se ve en el árbol. */
function flattenLayout(layout: ModularLayout): Lesson[] {
  const out: Lesson[] = [];
  for (const g of layout.modules) {
    for (const s of g.sections) out.push(...s.lessons);
    out.push(...g.unsectioned);
  }
  out.push(...layout.orphans);
  return out;
}

interface Props {
  courseId: string;
}

export function CourseStructureTree({ courseId }: Props) {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: queryKeys.admin.course(courseId),
    queryFn: () => adminCoursesRepo.getStructure(courseId),
  });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: queryKeys.admin.course(courseId) });
    qc.invalidateQueries({ queryKey: queryKeys.admin.courses() });
    const slug = q.data?.course.slug;
    if (slug) {
      qc.invalidateQueries({ queryKey: queryKeys.course.structureBySlug(slug) });
    }
  };

  const onError = (e: unknown) => {
    console.error('[admin] Error en el constructor', e);
    alert('No se pudo guardar el cambio. Revisa tu conexión e inténtalo de nuevo.');
  };

  const addModule = useMutation({
    mutationFn: (title: string) => adminCoursesRepo.addModule(courseId, title),
    onSuccess: invalidate,
    onError,
  });

  const renameModule = useMutation({
    mutationFn: (args: { id: string; title: string }) =>
      adminCoursesRepo.updateModule(courseId, args.id, { title: args.title }),
    onSuccess: invalidate,
    onError,
  });

  const addSection = useMutation({
    mutationFn: (args: { moduleId: string; title: string }) =>
      adminCoursesRepo.addSection(courseId, args.moduleId, args.title),
    onSuccess: invalidate,
    onError,
  });

  const renameSection = useMutation({
    mutationFn: (args: { id: string; title: string }) =>
      adminCoursesRepo.updateSection(courseId, args.id, { title: args.title }),
    onSuccess: invalidate,
    onError,
  });

  const addLesson = useMutation({
    mutationFn: (args: { moduleId?: string; sectionId?: string }) =>
      adminCoursesRepo.addLesson(courseId, args),
    onSuccess: invalidate,
    onError,
  });

  const deleteLesson = useMutation({
    mutationFn: (lessonId: string) =>
      adminCoursesRepo.deleteLesson(courseId, lessonId),
    onSuccess: invalidate,
    onError,
  });

  const deleteModule = useMutation({
    mutationFn: (moduleId: string) =>
      adminCoursesRepo.deleteModule(courseId, moduleId),
    onSuccess: invalidate,
    onError,
  });

  const deleteSection = useMutation({
    mutationFn: (sectionId: string) =>
      adminCoursesRepo.deleteSection(courseId, sectionId),
    onSuccess: invalidate,
    onError,
  });

  const reorderLessons = useMutation({
    mutationFn: (orderedIds: string[]) =>
      adminCoursesRepo.reorderLessons(courseId, orderedIds),
    onSuccess: invalidate,
    onError,
  });

  const reorderModules = useMutation({
    mutationFn: (orderedIds: string[]) =>
      adminCoursesRepo.reorderModules(courseId, orderedIds),
    onSuccess: invalidate,
    onError,
  });

  const reorderSections = useMutation({
    mutationFn: (args: { moduleId: string; orderedIds: string[] }) =>
      adminCoursesRepo.reorderSections(courseId, args.moduleId, args.orderedIds),
    onSuccess: invalidate,
    onError,
  });

  if (q.isLoading) {
    return <LoadingSkeleton variant="sidebar" rows={6} />;
  }
  if (q.isError || !q.data) {
    return (
      <ErrorState
        title="No pudimos cargar el constructor"
        onRetry={() => q.refetch()}
      />
    );
  }

  const structure = q.data;
  const isLinear = structure.course.structure_type === 'linear';
  const sortedLessons = [...structure.lessons].sort(byOrder);
  const busy =
    reorderLessons.isPending ||
    reorderModules.isPending ||
    reorderSections.isPending;

  function moveLinearLesson(idx: number, dir: -1 | 1) {
    const next = swap(sortedLessons, idx, dir);
    if (next) reorderLessons.mutate(next.map((l) => l.id));
  }

  function onAddModule() {
    const title = askName(
      'Nombre del capítulo',
      `Capítulo ${structure.modules.length + 1}`,
    );
    if (title) addModule.mutate(title);
  }

  return (
    <div className="surface-panel space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Temario</h2>
          <p className="text-sm text-slate-500">
            {isLinear
              ? 'Estructura lineal: lista ordenada de lecciones.'
              : 'Modular: capítulos, secciones opcionales y lecciones.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {isLinear ? (
            <Button
              size="sm"
              leftIcon={<Plus className="h-4 w-4" />}
              loading={addLesson.isPending}
              onClick={() => addLesson.mutate({})}
            >
              Lección
            </Button>
          ) : (
            <Button
              size="sm"
              leftIcon={<Plus className="h-4 w-4" />}
              loading={addModule.isPending}
              onClick={onAddModule}
            >
              Capítulo
            </Button>
          )}
        </div>
      </div>

      {isLinear ? (
        sortedLessons.length === 0 ? (
          <EmptyState
            title="Sin lecciones"
            description="Añade la primera lección de este curso."
          />
        ) : (
          <ul className="space-y-2">
            {sortedLessons.map((lesson, idx) => (
              <LessonRow
                key={lesson.id}
                courseId={courseId}
                lesson={lesson}
                number={idx + 1}
                canMoveUp={idx > 0}
                canMoveDown={idx < sortedLessons.length - 1}
                busy={busy}
                onMove={(dir) => moveLinearLesson(idx, dir)}
                onDelete={() => {
                  if (confirm(DELETE_LESSON_CONFIRM)) {
                    deleteLesson.mutate(lesson.id);
                  }
                }}
              />
            ))}
          </ul>
        )
      ) : (
        <ModularTree
          structure={structure}
          courseId={courseId}
          busy={busy}
          pendingAdd={addSection.isPending || addLesson.isPending}
          onAddSection={(moduleId, count) => {
            const title = askName('Nombre de la sección', `Sección ${count + 1}`);
            if (title) addSection.mutate({ moduleId, title });
          }}
          onRenameModule={(mod) => {
            const title = askName('Nuevo nombre del capítulo', mod.title);
            if (title && title !== mod.title) {
              renameModule.mutate({ id: mod.id, title });
            }
          }}
          onRenameSection={(sec) => {
            const title = askName('Nuevo nombre de la sección', sec.title);
            if (title && title !== sec.title) {
              renameSection.mutate({ id: sec.id, title });
            }
          }}
          onAddLesson={(args) => addLesson.mutate(args)}
          onDeleteModule={(mod) => {
            if (
              confirm(
                `¿Eliminar el capítulo «${mod.title}» con todas sus secciones y lecciones? No se puede deshacer.`,
              )
            ) {
              deleteModule.mutate(mod.id);
            }
          }}
          onDeleteSection={(sec) => {
            if (
              confirm(
                `¿Eliminar la sección «${sec.title}» y sus lecciones? No se puede deshacer.`,
              )
            ) {
              deleteSection.mutate(sec.id);
            }
          }}
          onDeleteLesson={(id) => {
            if (confirm(DELETE_LESSON_CONFIRM)) {
              deleteLesson.mutate(id);
            }
          }}
          onReorderModules={(ids) => reorderModules.mutate(ids)}
          onReorderSections={(moduleId, ids) =>
            reorderSections.mutate({ moduleId, orderedIds: ids })
          }
          onReorderLessons={(ids) => reorderLessons.mutate(ids)}
        />
      )}
    </div>
  );
}

interface ModularTreeProps {
  structure: CourseStructure;
  courseId: string;
  busy: boolean;
  pendingAdd: boolean;
  onAddSection: (moduleId: string, currentCount: number) => void;
  onRenameModule: (mod: CourseModule) => void;
  onRenameSection: (sec: CourseSection) => void;
  onAddLesson: (args: { moduleId?: string; sectionId?: string }) => void;
  onDeleteModule: (mod: CourseModule) => void;
  onDeleteSection: (sec: CourseSection) => void;
  onDeleteLesson: (lessonId: string) => void;
  onReorderModules: (orderedIds: string[]) => void;
  onReorderSections: (moduleId: string, orderedIds: string[]) => void;
  onReorderLessons: (orderedIds: string[]) => void;
}

function ModularTree(props: ModularTreeProps) {
  const { structure, courseId, busy, pendingAdd } = props;
  const layout = buildModularLayout(structure);

  /**
   * Mueve una lección dentro de su grupo y manda el orden completo del árbol,
   * así `order_index` queda igual a lo que ve el admin (y el alumno).
   */
  function moveLessonInGroup(group: Lesson[], idx: number, dir: -1 | 1) {
    const moved = swap(group, idx, dir);
    if (!moved) return;
    const groupIds = new Set(group.map((l) => l.id));
    const queue = [...moved];
    const full = flattenLayout(layout).map((l) =>
      groupIds.has(l.id) ? queue.shift()! : l,
    );
    props.onReorderLessons(full.map((l) => l.id));
  }

  function renderLessons(group: Lesson[]) {
    return (
      <ul className="mt-2 space-y-2">
        {group.map((lesson, idx) => (
          <LessonRow
            key={lesson.id}
            courseId={courseId}
            lesson={lesson}
            canMoveUp={idx > 0}
            canMoveDown={idx < group.length - 1}
            busy={busy}
            onMove={(dir) => moveLessonInGroup(group, idx, dir)}
            onDelete={() => props.onDeleteLesson(lesson.id)}
          />
        ))}
      </ul>
    );
  }

  if (layout.modules.length === 0 && layout.orphans.length === 0) {
    return (
      <EmptyState
        title="Sin capítulos"
        description="Crea un capítulo con el botón de arriba, o cambia el curso a estructura lineal en Datos del curso."
      />
    );
  }

  const moduleIds = layout.modules.map((g) => g.mod.id);

  return (
    <ol className="space-y-4">
      {layout.modules.map((g, mIdx) => {
        const sectionIds = g.sections.map((s) => s.sec.id);
        return (
          <li
            key={g.mod.id}
            className="rounded-xl border border-slate-200 bg-slate-50/80 p-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex min-w-0 items-start gap-2">
                <Layers className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900">
                    {g.mod.title}
                  </p>
                  {g.mod.description ? (
                    <p className="text-xs text-slate-500">{g.mod.description}</p>
                  ) : null}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1">
                <MoveButtons
                  label="capítulo"
                  canMoveUp={mIdx > 0}
                  canMoveDown={mIdx < layout.modules.length - 1}
                  busy={busy}
                  onMove={(dir) => {
                    const next = swap(moduleIds, mIdx, dir);
                    if (next) props.onReorderModules(next);
                  }}
                />
                <Button
                  size="sm"
                  variant="ghost"
                  leftIcon={<Pencil className="h-3.5 w-3.5" />}
                  onClick={() => props.onRenameModule(g.mod)}
                >
                  Renombrar
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  loading={pendingAdd}
                  onClick={() => props.onAddSection(g.mod.id, g.sections.length)}
                >
                  + Sección
                </Button>
                {g.sections.length === 0 ? (
                  <Button
                    size="sm"
                    variant="outline"
                    loading={pendingAdd}
                    onClick={() => props.onAddLesson({ moduleId: g.mod.id })}
                  >
                    + Lección
                  </Button>
                ) : null}
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-rose-600"
                  onClick={() => props.onDeleteModule(g.mod)}
                >
                  Eliminar
                </Button>
              </div>
            </div>

            {g.sections.length > 0 ? (
              <ul className="mt-4 space-y-3 border-l-2 border-slate-200 pl-4">
                {g.sections.map((s, sIdx) => (
                  <li key={s.sec.id}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        {s.sec.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-1">
                        <MoveButtons
                          label="sección"
                          canMoveUp={sIdx > 0}
                          canMoveDown={sIdx < g.sections.length - 1}
                          busy={busy}
                          onMove={(dir) => {
                            const next = swap(sectionIds, sIdx, dir);
                            if (next) props.onReorderSections(g.mod.id, next);
                          }}
                        />
                        <Button
                          size="sm"
                          variant="ghost"
                          leftIcon={<Pencil className="h-3.5 w-3.5" />}
                          onClick={() => props.onRenameSection(s.sec)}
                        >
                          Renombrar
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          loading={pendingAdd}
                          onClick={() =>
                            props.onAddLesson({
                              moduleId: g.mod.id,
                              sectionId: s.sec.id,
                            })
                          }
                        >
                          + Lección
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-rose-600"
                          onClick={() => props.onDeleteSection(s.sec)}
                        >
                          Eliminar
                        </Button>
                      </div>
                    </div>
                    {s.lessons.length > 0 ? (
                      renderLessons(s.lessons)
                    ) : (
                      <p className="mt-2 text-xs text-slate-400">
                        Sin lecciones en esta sección.
                      </p>
                    )}
                  </li>
                ))}
                {g.unsectioned.length > 0 ? (
                  <li>
                    <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">
                      Sin sección
                    </p>
                    <p className="text-xs text-amber-700/90">
                      Este capítulo tiene secciones: asigna estas lecciones a una
                      (Editar → Ubicación en el temario) para poder publicar.
                    </p>
                    {renderLessons(g.unsectioned)}
                  </li>
                ) : null}
              </ul>
            ) : g.unsectioned.length > 0 ? (
              renderLessons(g.unsectioned)
            ) : (
              <p className="mt-3 text-xs text-slate-400">
                Sin lecciones en este capítulo.
              </p>
            )}
          </li>
        );
      })}

      {layout.orphans.length > 0 ? (
        <li className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
          <p className="text-sm font-semibold text-amber-900">Sin capítulo</p>
          <p className="text-xs text-amber-800/90">
            En un curso modular cada lección debe estar en un capítulo. Asígnalas
            (Editar → Ubicación en el temario) o elimínalas.
          </p>
          {renderLessons(layout.orphans)}
        </li>
      ) : null}
    </ol>
  );
}

function MoveButtons({
  label,
  canMoveUp,
  canMoveDown,
  busy,
  onMove,
}: {
  label: string;
  canMoveUp: boolean;
  canMoveDown: boolean;
  busy: boolean;
  onMove: (dir: -1 | 1) => void;
}) {
  return (
    <>
      <Button
        type="button"
        size="icon"
        variant="ghost"
        aria-label={`Subir ${label}`}
        disabled={busy || !canMoveUp}
        onClick={() => onMove(-1)}
      >
        <ChevronUp className="h-4 w-4" />
      </Button>
      <Button
        type="button"
        size="icon"
        variant="ghost"
        aria-label={`Bajar ${label}`}
        disabled={busy || !canMoveDown}
        onClick={() => onMove(1)}
      >
        <ChevronDown className="h-4 w-4" />
      </Button>
    </>
  );
}

function LessonRow({
  courseId,
  lesson,
  number,
  canMoveUp,
  canMoveDown,
  busy,
  onMove,
  onDelete,
}: {
  courseId: string;
  lesson: Lesson;
  number?: number;
  canMoveUp: boolean;
  canMoveDown: boolean;
  busy: boolean;
  onMove: (dir: -1 | 1) => void;
  onDelete: () => void;
}) {
  const published = lesson.status === 'published';
  return (
    <li className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-slate-900">
          {number != null ? `${number}. ` : ''}
          {lesson.title}
        </p>
        <LessonContentChips lesson={lesson} className="mt-1" />
        <p className="mt-1 flex flex-wrap items-center gap-2 text-xs">
          <span
            className={cn(
              'rounded-full px-2 py-0.5 font-medium',
              published
                ? 'bg-emerald-50 text-emerald-800'
                : 'bg-slate-100 text-slate-600',
            )}
          >
            {published ? 'Publicada' : 'Borrador'}
          </span>
          {lesson.is_preview ? (
            <span className="text-slate-500">Vista previa</span>
          ) : null}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <MoveButtons
          label="lección"
          canMoveUp={canMoveUp}
          canMoveDown={canMoveDown}
          busy={busy}
          onMove={onMove}
        />
        <Link
          to={`/admin/cursos/${courseId}/lecciones/${lesson.id}`}
          className={outlineLinkClass}
        >
          Editar
        </Link>
        <Button
          size="icon"
          variant="ghost"
          className="text-rose-600 hover:bg-rose-50"
          aria-label="Eliminar lección"
          onClick={onDelete}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </li>
  );
}
