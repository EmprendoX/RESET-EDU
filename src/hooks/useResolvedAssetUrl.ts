import { useEffect, useState } from 'react';
import { getSupabase } from '@/lib/supabase/client';
import {
  getLessonAssetSignedUrl,
  isStoragePath,
} from '@/lib/storage/lessonAssetsRepo';

interface State {
  url: string | null;
  loading: boolean;
  error: Error | null;
}

/** Resultado de firmar un storage path concreto (`key`). */
interface SignedState extends State {
  key: string;
}

/**
 * Resuelve un valor de `pdf_url`/`file_url` a una URL utilizable:
 * - URL externa (http/https/blob/data) → se devuelve tal cual.
 * - Storage path (`course_id/lesson_id/...`) → se firma con TTL.
 * - Vacío → `url=null`, sin error.
 *
 * Mientras un storage path no tenga su URL firmada (primer render o cambio de
 * lección) devolvemos `loading: true`, nunca un error ni la URL de la lección
 * anterior.
 */
export function useResolvedAssetUrl(
  raw: string | undefined | null,
  ttl = 3600,
): State {
  const trimmed = raw?.trim() ?? '';
  const isStorage = trimmed !== '' && isStoragePath(trimmed);

  const [signed, setSigned] = useState<SignedState | null>(null);

  useEffect(() => {
    if (!isStorage) return;
    let cancelled = false;
    const sb = getSupabase();
    if (!sb) {
      setSigned({
        key: trimmed,
        url: null,
        loading: false,
        error: new Error('Supabase no está configurado'),
      });
      return;
    }
    void (async () => {
      try {
        const url = await getLessonAssetSignedUrl(sb, trimmed, ttl);
        if (!cancelled) {
          setSigned({ key: trimmed, url, loading: false, error: null });
        }
      } catch (err) {
        if (!cancelled) {
          setSigned({
            key: trimmed,
            url: null,
            loading: false,
            error:
              err instanceof Error ? err : new Error('No se pudo firmar la URL'),
          });
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [trimmed, isStorage, ttl]);

  if (!trimmed) return { url: null, loading: false, error: null };
  if (!isStorage) return { url: trimmed, loading: false, error: null };
  if (!signed || signed.key !== trimmed) {
    return { url: null, loading: true, error: null };
  }
  return { url: signed.url, loading: signed.loading, error: signed.error };
}
