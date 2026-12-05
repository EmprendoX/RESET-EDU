import { useState } from 'react';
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

        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-slate-600">
            Portada del curso (URL de la imagen)
          </label>
          <input
            className="focus-ring mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            placeholder="https://…"
            {...register('cover_image_url')}
          />
          <p className="mt-1 text-xs text-slate-500">
            Pega el enlace público de la imagen (debe empezar con https://).
          </p>
          <FieldError message={errors.cover_image_url?.message} />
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
