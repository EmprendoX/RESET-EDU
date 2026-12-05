import { env } from '@/config/env';
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase/client';

const BUCKET = 'course-covers';
const MAX_BYTES = 5 * 1024 * 1024;
const TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

/**
 * Sube la portada de un curso al bucket público `course-covers` y devuelve su
 * URL pública. Lanza errores con mensajes listos para mostrar.
 */
export async function uploadCourseCover(courseId: string, file: File): Promise<string> {
  const ext = TYPES[file.type];
  if (!ext) {
    throw new Error('Usa una imagen JPG, PNG o WebP.');
  }
  if (file.size > MAX_BYTES) {
    throw new Error('La imagen pesa más de 5 MB. Usa una más ligera.');
  }
  const sb = getSupabase();
  if (!(isSupabaseConfigured() && env.useSupabaseData && sb)) {
    throw new Error(
      'Subir imágenes no está disponible en modo demo. Pega un enlace https.',
    );
  }
  const path = `${courseId}/${crypto.randomUUID()}.${ext}`;
  const { error } = await sb.storage.from(BUCKET).upload(path, file, {
    cacheControl: '31536000',
    upsert: false,
    contentType: file.type,
  });
  if (error) {
    console.error('[portada] Error al subir', error);
    throw new Error('No se pudo subir la imagen. Inténtalo de nuevo.');
  }
  return sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}
