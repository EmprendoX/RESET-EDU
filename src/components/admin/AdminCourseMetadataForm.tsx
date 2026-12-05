import { useRef, useState } from 'react';
import { ImageUp } from 'lucide-react';
import { uploadCourseCover } from '@/lib/storage/courseCoversRepo';
import { useForm, type FieldPath } from 'react-hook-form';
import { courseMetadataSchema } from '@/lib/admin/courseMetadataSchema';
import type { CourseMetadataFormValues } from '@/types/admin';
import { slugify } from '@/lib/admin/slugify';
import { Button } from '@/components/ui/Button';

/** Resultado de guardar: el formulario muestra el error junto al campo. */
export type CourseMetadataSaveResult =
  | { ok: true }
  | { ok: false; field?: FieldPath<CourseMetadataFormValues>; message: string };

interface Props {
  defaultValues: CourseMetadataFormValues;
  onSubmit: (values: CourseMetadataFormValues) => Promise<CourseMetadataSaveResult>;
  /** Para subir la portada (carpeta del curso en Storage). */
  courseId?: string;
}

function SectionTitle({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className="md:col-span-2">
      <h2 className="text-xs font-bold uppercase tracking-wide text-slate-500">
        {title}
      </h2>
      {description ? (
        <p className="mt-1 text-xs text-slate-500">{description}</p>
      ) : null}
    </div>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-xs text-rose-600">{message}</p>;
}

export function AdminCourseMetadataForm({
  defaultValues,
  onSubmit,
  courseId,
}: Props) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    clearErrors,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<CourseMetadataFormValues>({
    defaultValues,
    values: defaultValues,
    // Si el curso se recarga (p. ej. al publicar), no pisamos lo que el admin
    // está escribiendo y aún no guardó.
    resetOptions: { keepDirtyValues: true },
  });

  const [formMessage, setFormMessage] = useState<
    { kind: 'ok' | 'error'; text: string } | null
  >(null);

  const isFree = watch('is_free');
  const coverUrl = watch('cover_image_url');
  const coverInputRef = useRef<HTMLInputElement>(null);
  const [coverUploading, setCoverUploading] = useState(false);
  const [coverMessage, setCoverMessage] = useState<
    { kind: 'ok' | 'error'; text: string } | null
  >(null);

  async function onCoverFile(file: File | undefined) {
    if (!file || !courseId) return;
    setCoverMessage(null);
    setCoverUploading(true);
    try {
      const url = await uploadCourseCover(courseId, file);
      setValue('cover_image_url', url, { shouldDirty: true });
      clearErrors('cover_image_url');
      setCoverMessage({
        kind: 'ok',
        text: 'Imagen lista. Pulsa «Guardar cambios» para aplicarla.',
      });
    } catch (e) {
      setCoverMessage({
        kind: 'error',
        text: e instanceof Error ? e.message : 'No se pudo subir la imagen.',
      });
    } finally {
      setCoverUploading(false);
      if (coverInputRef.current) coverInputRef.current.value = '';
    }
  }

  async function submit(values: CourseMetadataFormValues) {
    setFormMessage(null);
    clearErrors();
    const parsed = courseMetadataSchema.safeParse(values);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (typeof field === 'string') {
          setError(field as FieldPath<CourseMetadataFormValues>, {
            message: issue.message,
          });
        }
      }
      setFormMessage({
        kind: 'error',
        text: 'No se guardó: revisa los campos marcados en rojo.',
      });
      return;
    }
    try {
      const result = await onSubmit(parsed.data);
      if (result.ok) {
        setFormMessage({ kind: 'ok', text: 'Cambios guardados.' });
        return;
      }
      if (result.field) {
        setError(result.field, { message: result.message });
      }
      setFormMessage({ kind: 'error', text: result.message });
    } catch {
      setFormMessage({
        kind: 'error',
        text: 'No se pudo guardar. Revisa tu conexión e inténtalo de nuevo.',
      });
    }
  }

  return (
    <form onSubmit={handleSubmit(submit)} className="surface-panel space-y-8 p-6">
      <div className="grid gap-4 md:grid-cols-2">
        <SectionTitle
          title="General"
          description="Identidad del curso y textos públicos del catálogo."
        />

        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-slate-600">
            Título
          </label>
          <input
            className="focus-ring mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            {...register('title')}
          />
          <FieldError message={errors.title?.message} />
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-slate-600">
            Slug (URL)
          </label>
          <input
            className="focus-ring mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm"
            {...register('slug')}
          />
          <div className="mt-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setValue('slug', slugify(watch('title')), {
                  shouldDirty: true,
                });
                clearErrors('slug');
              }}
            >
              Generar desde título
            </Button>
          </div>
          <FieldError message={errors.slug?.message} />
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-slate-600">
            Descripción corta
          </label>
          <textarea
            rows={2}
            className="focus-ring mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            {...register('short_description')}
          />
          <FieldError message={errors.short_description?.message} />
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-slate-600">
            Descripción larga
          </label>
          <textarea
            rows={5}
            className="focus-ring mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            {...register('description')}
          />
          <FieldError message={errors.description?.message} />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600">
            Categoría
          </label>
          <input
            className="focus-ring mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            {...register('category')}
          />
          <FieldError message={errors.category?.message} />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600">
            Nivel
          </label>
          <select
            className="focus-ring mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            {...register('level')}
          >
            <option value="beginner">Principiante</option>
            <option value="intermediate">Intermedio</option>
            <option value="advanced">Avanzado</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600">
            Idioma del curso
          </label>
          <select
            className="focus-ring mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            {...register('language')}
          >
            <option value="es">Español</option>
            <option value="en">Inglés</option>
          </select>
          <p className="mt-1 text-xs text-slate-500">
            En qué idioma está hecho el curso. En el catálogo aparece con su
            etiqueta ES o EN.
          </p>
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-slate-600">
            Portada del curso
          </label>
          <div className="mt-1 flex flex-col gap-3 sm:flex-row sm:items-start">
            <div
              className="h-24 w-40 shrink-0 rounded-lg border border-slate-200 bg-slate-100 bg-cover bg-center"
              style={
                coverUrl?.startsWith('https://')
                  ? { backgroundImage: `url(${coverUrl})` }
                  : undefined
              }
              aria-hidden
            />
            <div className="min-w-0 flex-1 space-y-2">
              {courseId ? (
                <>
                  <input
                    ref={coverInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => void onCoverFile(e.target.files?.[0])}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    loading={coverUploading}
                    leftIcon={<ImageUp className="h-4 w-4" />}
                    onClick={() => coverInputRef.current?.click()}
                  >
                    Subir imagen
                  </Button>
                </>
              ) : null}
              <input
                className="focus-ring w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                placeholder="…o pega el enlace https:// de una imagen"
                {...register('cover_image_url')}
              />
              <p className="text-xs text-slate-500">
                JPG, PNG o WebP de hasta 5 MB. Recomendado: horizontal, 1600×900.
              </p>
              {coverMessage ? (
                <p
                  role="status"
                  className={
                    coverMessage.kind === 'ok'
                      ? 'text-xs text-emerald-700'
                      : 'text-xs text-rose-600'
                  }
                >
                  {coverMessage.text}
                </p>
              ) : null}
              <FieldError message={errors.cover_image_url?.message} />
            </div>
          </div>
        </div>

        <SectionTitle
          title="Acceso"
          description="Estructura y modalidad. Para publicar o pasar a borrador usa los botones de arriba."
        />

        <div>
          <label className="block text-xs font-medium text-slate-600">
            Estructura del curso
          </label>
          <select
            className="focus-ring mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            {...register('structure_type')}
          >
            <option value="linear">Lineal</option>
            <option value="modular">Modular (capítulos / secciones)</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <p className="text-xs font-medium text-slate-600">Modalidad</p>
          <div className="mt-2 flex flex-wrap gap-4">
            <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-800">
              <input
                type="radio"
                className="text-brand-600 focus-ring"
                checked={isFree}
                onChange={() => {
                  setValue('is_free', true, { shouldDirty: true });
                  setValue('price', '', { shouldDirty: true });
                  clearErrors('price');
                }}
              />
              Gratis
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-800">
              <input
                type="radio"
                className="text-brand-600 focus-ring"
                checked={!isFree}
                onChange={() =>
                  setValue('is_free', false, { shouldDirty: true })
                }
              />
              De pago
            </label>
          </div>
        </div>

        <div className="flex items-center md:col-span-2">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" {...register('is_featured')} />
            Mostrar como destacado en la portada
          </label>
        </div>

        <div className={isFree ? 'opacity-50 md:col-span-2' : 'md:col-span-2'}>
          <label className="block text-xs font-medium text-slate-600">
            Precio (cursos de pago)
          </label>
          <input
            type="text"
            inputMode="decimal"
            disabled={isFree}
            placeholder="Ej. 1500"
            className="focus-ring mt-1 w-full max-w-xs rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:cursor-not-allowed"
            {...register('price')}
          />
          <FieldError message={errors.price?.message} />
        </div>

        <SectionTitle
          title="Mentor IA"
          description="Contexto que recibirá el mentor para orientar respuestas a nivel curso."
        />

        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-slate-600">
            Contexto IA del curso
          </label>
          <textarea
            rows={4}
            className="focus-ring mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            {...register('ai_context')}
          />
          <FieldError message={errors.ai_context?.message} />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-4">
        {formMessage ? (
          <p
            role="status"
            className={
              formMessage.kind === 'ok'
                ? 'text-sm text-emerald-700'
                : 'text-sm text-rose-600'
            }
          >
            {formMessage.text}
          </p>
        ) : isDirty ? (
          <p className="text-sm text-amber-700">Tienes cambios sin guardar.</p>
        ) : null}
        <Button type="submit" loading={isSubmitting}>
          Guardar cambios
        </Button>
      </div>
    </form>
  );
}
