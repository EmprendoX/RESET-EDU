import type { AuthError } from '@supabase/supabase-js';
import { getI18n } from '@/i18n';

function isAuthError(e: unknown): e is AuthError {
  return (
    typeof e === 'object' &&
    e !== null &&
    'message' in e &&
    typeof (e as AuthError).message === 'string'
  );
}

/**
 * Mensajes claros (en el idioma de la página) para errores típicos de
 * Supabase Auth.
 */
export function mapAuthError(error: unknown): string {
  const e = getI18n().t.authErrors;
  if (!error) return e.unexpected;

  const msg = isAuthError(error)
    ? error.message
    : error instanceof Error
      ? error.message
      : String(error);

  const lower = msg.toLowerCase();

  if (
    lower.includes('invalid login credentials') ||
    lower.includes('invalid credentials') ||
    msg === 'Invalid login credentials'
  ) {
    return e.invalidCredentials;
  }

  if (
    lower.includes('email not confirmed') ||
    lower.includes('not confirmed')
  ) {
    return e.emailNotConfirmed;
  }

  if (
    lower.includes('user already registered') ||
    lower.includes('already been registered') ||
    lower.includes('already exists')
  ) {
    return e.alreadyRegistered;
  }

  if (lower.includes('should be different from the old password')) {
    return e.samePassword;
  }

  if (
    lower.includes('auth session missing') ||
    lower.includes('session_not_found')
  ) {
    return e.linkExpired;
  }

  if (
    lower.includes('password') &&
    (lower.includes('weak') || lower.includes('short') || lower.includes('least'))
  ) {
    return e.weakPassword;
  }

  if (lower.includes('network') || lower.includes('fetch')) {
    return e.network;
  }

  if (lower.includes('rate limit') || lower.includes('too many')) {
    return e.rateLimit;
  }

  return msg.length > 0 && msg.length < 200
    ? msg
    : e.generic;
}
