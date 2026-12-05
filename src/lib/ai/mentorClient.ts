import type { MentorRequest, MentorResponse } from '@/types/ai';
import { env } from '@/config/env';
import { businessProfileRepo } from '@/lib/business/businessProfileRepo';
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase/client';
import { nowIso, randomDelay, uid } from '@/lib/utils/time';
import { getMockMentorAnswer } from './prompts';
import { getI18n } from '@/i18n';

/** Avisos para el alumno, en el idioma de la página. */
function mentorErrors() {
  return getI18n().t.mentor.errors;
}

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
    throw new Error(mentorErrors().connection);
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
    throw new Error(mentorErrors().unavailable);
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
    throw new Error(mentorErrors().unavailable);
  }

  if (!res.ok) {
    console.error('[mentor] HTTP', res.status, payload.error);
    const errors = mentorErrors();
    if (res.status === 401) throw new Error(errors.sessionExpired);
    if (res.status === 403) {
      throw new Error(
        payload.error?.toLowerCase().includes('hilo')
          ? errors.threadGone
          : errors.noAccess,
      );
    }
    if (res.status === 504) throw new Error(errors.tooSlow);
    if (res.status === 502) throw new Error(errors.couldNotAnswer);
    throw new Error(errors.unavailable);
  }
  if (!payload.answer || !payload.threadId) {
    console.error('[mentor] Respuesta incompleta', payload);
    throw new Error(mentorErrors().unavailable);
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
      throw new Error(mentorErrors().signInRequired);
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
    language: request.courseLanguage ?? 'es',
  });

  return {
    answer,
    messageId: uid('msg'),
    threadId: request.threadId ?? uid('thread'),
    createdAt: nowIso(),
    suggestedNoteTitle,
  };
}
