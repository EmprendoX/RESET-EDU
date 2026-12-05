import type { MentorRequest, MentorResponse } from '@/types/ai';
import { env } from '@/config/env';
import { businessProfileRepo } from '@/lib/business/businessProfileRepo';
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase/client';
import { nowIso, randomDelay, uid } from '@/lib/utils/time';
import { getMockMentorAnswer } from './prompts';

const MENTOR_UNAVAILABLE =
  'El mentor no está disponible en este momento. Inténtalo de nuevo en unos minutos.';

function shouldCallLiveMentor(): boolean {
  const sb = getSupabase();
  return Boolean(
    isSupabaseConfigured() && sb && env.useSupabaseData && env.useMentorApi,
  );
}

async function postMentorChat(
  request: MentorRequest,
  accessToken: string,
): Promise<MentorResponse> {
  let res: Response;
  try {
    res = await fetch(env.mentor.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        courseId: request.courseId,
        lessonId: request.lessonId,
        threadId: request.threadId,
        userMessage: request.userMessage,
        mentorMode: request.mentorMode,
        selectedText: request.selectedText,
        currentFileContext: request.currentFileContext,
      }),
    });
  } catch {
    throw new Error(
      'No se pudo conectar con el mentor. Revisa tu conexión a internet.',
    );
  }

  // Vite dev (puerto 5173) no sirve Netlify Functions: el SPA fallback
  // devuelve 404 con el index.html. El detalle técnico va a la consola; al
  // alumno le mostramos un mensaje sin jerga.
  if (res.status === 404) {
    console.error(
      '[mentor] Endpoint no disponible (404). En local arranca `netlify dev` ' +
        '(puerto 8888) en vez de `vite dev`; en producción revisa que la ' +
        'función `mentor-chat` esté desplegada.',
    );
    throw new Error(MENTOR_UNAVAILABLE);
  }

  const text = await res.text();
  let payload: MentorResponse & { error?: string };
  try {
    payload = JSON.parse(text) as MentorResponse & { error?: string };
  } catch {
    console.error(
      `[mentor] Respuesta no JSON (HTTP ${res.status}). Revisa OPENAI_API_KEY ` +
        'y SUPABASE_SERVICE_ROLE_KEY en las variables del servidor.',
      text.slice(0, 300),
    );
    throw new Error(MENTOR_UNAVAILABLE);
  }

  if (!res.ok) {
    console.error('[mentor] HTTP', res.status, payload.error);
    if (res.status === 401) {
      throw new Error('Tu sesión expiró. Vuelve a iniciar sesión para usar al mentor.');
    }
    if (res.status === 403) {
      throw new Error(
        payload.error?.toLowerCase().includes('hilo')
          ? 'Esta conversación ya no está disponible. Recarga la página e inténtalo de nuevo.'
          : 'No tienes acceso al mentor de este curso.',
      );
    }
    // 502/504 ya traen un mensaje pensado para el alumno; el resto (500) no.
    if ((res.status === 502 || res.status === 504) && payload.error) {
      throw new Error(payload.error);
    }
    throw new Error(MENTOR_UNAVAILABLE);
  }
  if (!payload.answer || !payload.threadId) {
    console.error('[mentor] Respuesta incompleta', payload);
    throw new Error(MENTOR_UNAVAILABLE);
  }

  return {
    answer: payload.answer,
    messageId: payload.messageId,
    threadId: payload.threadId,
    createdAt: payload.createdAt,
    suggestedNoteTitle: payload.suggestedNoteTitle,
  };
}

/**
 * Mentor client adapter: mock local o `/.netlify/functions/mentor-chat` si
 * `VITE_USE_SUPABASE_DATA` y `VITE_USE_MENTOR_API` están activos.
 */
export async function sendMentorMessage(
  request: MentorRequest,
): Promise<MentorResponse> {
  if (shouldCallLiveMentor()) {
    const token = request.accessToken?.trim();
    if (!token) {
      throw new Error('Inicia sesión para usar al mentor.');
    }
    return postMentorChat(request, token);
  }

  await randomDelay(700, 1400);

  const profile = await businessProfileRepo.get();
  const { answer, suggestedNoteTitle } = getMockMentorAnswer({
    mode: request.mentorMode,
    userMessage: request.userMessage,
    selectedText: request.selectedText,
    businessName: profile.business_name,
  });

  return {
    answer,
    messageId: uid('msg'),
    threadId: request.threadId ?? uid('thread'),
    createdAt: nowIso(),
    suggestedNoteTitle,
  };
}
