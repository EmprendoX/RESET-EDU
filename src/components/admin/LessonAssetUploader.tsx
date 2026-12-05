import { useState } from 'react';
import type { UseFormGetValues } from 'react-hook-form';
import type { LessonFilesPatch, LessonFormValues } from '@/types/admin';
import type { FileType } from '@/types/lesson';
import { Button } from '@/components/ui/Button';
import { AdminMockFileDropzone } from '@/components/admin/AdminMockFileDropzone';
import { cn } from '@/lib/utils/cn';
import { getSupabase } from '@/lib/supabase/client';
import { adminCoursesRepo } from '@/lib/courses/adminCoursesRepo';
import {
  isStoragePath,
  removeLessonAssetByStoragePath,
  uploadLessonAsset,
} from '@/lib/storage/lessonAssetsRepo';

type UploadState = 'idle' | 'uploading' | 'uploaded' | 'error';

type RowKind = 'pdf' | 'pptx';

interface RowConfig {
  id: RowKind;
  label: string;
  hint: string;
  accept: string;
  field: 'pdf_url' | 'file_url';
  validate: (file: File) => string | null;
}

const ROWS: RowConfig[] = [
  {
    id: 'pdf',
    label: 'PDF',
    hint: 'Se ve directo en el aula. Es el formato recomendado.',
    accept: 'application/pdf,.pdf',
    field: 'pdf_url',
    validate: (f) =>
      f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')
        ? null
        : 'Selecciona un archivo PDF.',
  },
  {
    id: 'pptx',
    label: 'Presentación (PPT/PPTX)',
    hint: 'Para que se vea mejor en el aula, exporta la presentación a PDF y súbela arriba.',
    accept:
      '.ppt,.pptx,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation',
    field: 'file_url',
    validate: (f) => {
      const n = f.name.toLowerCase();
      if (n.endsWith('.ppt') || n.endsWith('.pptx')) return null;
      if (f.type.includes('presentation') || f.type.includes('powerpoint'))
        return null;
      return 'Selecciona un PowerPoint (.ppt o .pptx).';
    },
  },
];

const MAX_BYTES = 50 * 1024 * 1024;

/**
 * Tipo de lección tras subir un archivo, sin esconder lo que ya tenía:
 * un PDF junto a video o texto pasa a "mixto" (el aula muestra todo).
 */
function fileTypeAfterUpload(
  kind: RowKind,
  values: LessonFormValues,
): FileType {
  const current = values.file_type;
  const hasVideo = Boolean(values.video_url.trim());
  const hasText = Boolean(values.content_text.trim());
  if (kind === 'pdf') {
    return hasVideo || hasText || current === 'mixed' ? 'mixed' : 'pdf';
  }
  // PPT: solo pasa a "presentación" si no hay PDF ni video que perder.
  if (hasVideo || Boolean(values.pdf_url.trim())) return current;
  return 'pptx';
}

/** Tipo de lección tras quitar su archivo principal. */
function fileTypeAfterRemove(
  kind: RowKind,
  values: LessonFormValues,
): FileType {
  const current = values.file_type;
  const removedIsPrimary =
    (kind === 'pdf' && current === 'pdf') ||
    (kind === 'pptx' && current === 'pptx');
  if (!removedIsPrimary) return current;
  return values.video_url.trim() ? 'video' : 'text';
}

interface RowProps {
  row: RowConfig;
  courseId: string;
  lessonId: string;
  getValues: UseFormGetValues<LessonFormValues>;
  onFilesPersisted: (patch: LessonFilesPatch) => void;
}

function UploadRow({
  row,
  courseId,
  lessonId,
  getValues,
  onFilesPersisted,
}: RowProps) {
  const [state, setState] = useState<UploadState>('idle');
  const [error, setError] = useState<string | null>(null);
  const [pendingName, setPendingName] = useState<string | null>(null);

  async function onFiles(files: File[]) {
    const file = files[0];
    if (!file) return;
    const sb = getSupabase();
    if (!sb) {
      setError('La subida de archivos no está disponible en modo demo.');
      setState('error');
      return;
    }
    const v = row.validate(file);
    if (v) {
      setError(v);
      setState('error');
      return;
    }
    if (file.size > MAX_BYTES) {
      setError(
        `El archivo supera los ${Math.round(MAX_BYTES / 1024 / 1024)} MB.`,
      );
      setState('error');
      return;
    }
    setError(null);
    setPendingName(file.name);
    setState('uploading');

    const values = getValues();
    const prev = values[row.field];
    let uploadedPath: string | null = null;
    try {
      const result = await uploadLessonAsset(sb, {
        courseId,
        lessonId,
        file,
        fileTypeHint: row.id,
      });
      uploadedPath = result.storagePath;
      const patch: LessonFilesPatch = {
        [row.field]: result.storagePath,
        file_type: fileTypeAfterUpload(row.id, values),
      };
      // Primero dejamos el archivo nuevo asignado en la lección...
      await adminCoursesRepo.updateLessonFiles(courseId, lessonId, patch);
      onFilesPersisted(patch);
      setState('uploaded');
      // ...y solo entonces borramos el anterior, para no dejar la lección
      // apuntando a un archivo que ya no existe.
      if (prev && isStoragePath(prev) && prev !== result.storagePath) {
        await removeLessonAssetByStoragePath(sb, prev).catch((e) =>
          console.error('[admin] No se pudo borrar el archivo anterior', e),
        );
      }
    } catch (err) {
      console.error('[admin] Error subiendo archivo de lección', err);
      if (uploadedPath) {
        // Se subió pero no se pudo asignar: lo borramos para no dejar basura.
        await removeLessonAssetByStoragePath(sb, uploadedPath).catch(
          () => undefined,
        );
      }
      setError(
        err instanceof Error && err.message
          ? `No se pudo subir el archivo: ${err.message}`
          : 'No se pudo subir el archivo.',
      );
      setState('error');
    }
  }

  async function onRemove() {
    const sb = getSupabase();
    const values = getValues();
    const current = values[row.field];
    if (
      !confirm(
        '¿Quitar este archivo de la lección? Se borrará del almacenamiento.',
      )
    ) {
      return;
    }
    setError(null);
    setState('uploading');
    try {
      const patch: LessonFilesPatch = {
        [row.field]: null,
        file_type: fileTypeAfterRemove(row.id, values),
      };
      await adminCoursesRepo.updateLessonFiles(courseId, lessonId, patch);
      onFilesPersisted(patch);
      if (sb && current && isStoragePath(current)) {
        await removeLessonAssetByStoragePath(sb, current).catch((e) =>
          console.error('[admin] No se pudo borrar el archivo', e),
        );
      }
      setPendingName(null);
      setState('idle');
    } catch (err) {
      console.error('[admin] Error quitando archivo de lección', err);
      setError('No se pudo quitar el archivo. Inténtalo de nuevo.');
      setState('error');
    }
  }

  const busy = state === 'uploading';
  const currentValue = getValues(row.field);
  const hasStoredPath = isStoragePath(currentValue);
  const storedName = hasStoredPath
    ? currentValue.split('/').pop()?.replace(/^[0-9a-f-]{36}-/i, '')
    : null;

  return (
    <li className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white px-3 py-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-slate-900">{row.label}</p>
          <p className="text-xs text-slate-500">{row.hint}</p>
          {pendingName && state !== 'idle' ? (
            <p className="mt-1 truncate text-xs text-slate-700">{pendingName}</p>
          ) : storedName ? (
            <p className="mt-1 truncate text-xs text-slate-700">{storedName}</p>
          ) : null}
          {state === 'error' && error ? (
            <p className="mt-1 text-xs text-rose-600">{error}</p>
          ) : null}
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <span
            className={cn(
              'rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase',
              state === 'idle' && 'bg-slate-100 text-slate-600',
              state === 'uploading' && 'bg-amber-50 text-amber-800',
              state === 'uploaded' && 'bg-emerald-50 text-emerald-800',
              state === 'error' && 'bg-rose-50 text-rose-700',
            )}
          >
            {state === 'idle' && (hasStoredPath ? 'Asignado' : 'Sin archivo')}
            {state === 'uploading' && 'Guardando…'}
            {state === 'uploaded' && 'Asignado y guardado'}
            {state === 'error' && 'Revisa el archivo'}
          </span>
          {hasStoredPath ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={busy}
              onClick={() => void onRemove()}
            >
              Quitar
            </Button>
          ) : null}
        </div>
      </div>
      <AdminMockFileDropzone
        variant="compact"
        accept={row.accept}
        disabled={busy}
        description={
          hasStoredPath
            ? 'Sube otro archivo para reemplazarlo.'
            : 'Suelta el archivo o haz clic para elegirlo.'
        }
        onFilesSelected={(f) => void onFiles(f)}
      />
    </li>
  );
}

interface Props {
  courseId: string;
  lessonId: string;
  getValues: UseFormGetValues<LessonFormValues>;
  /** Se llama cuando el cambio de archivos ya quedó guardado en la lección. */
  onFilesPersisted: (patch: LessonFilesPatch) => void;
  className?: string;
}

export function LessonAssetUploader({
  courseId,
  lessonId,
  getValues,
  onFilesPersisted,
  className,
}: Props) {
  return (
    <div className={cn('md:col-span-2', className)}>
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        Subir archivos de lección
      </p>
      <p className="mt-1 text-xs text-slate-500">
        Se guardan en privado y quedan asignados a la lección en cuanto terminan
        de subir. Solo los ven los alumnos con acceso al curso.
      </p>
      <ul className="mt-3 space-y-3">
        {ROWS.map((row) => (
          <UploadRow
            key={row.id}
            row={row}
            courseId={courseId}
            lessonId={lessonId}
            getValues={getValues}
            onFilesPersisted={onFilesPersisted}
          />
        ))}
      </ul>
    </div>
  );
}
