import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase/client';
import { mapAuthError } from '@/lib/auth/mapAuthError';
import { Button } from '@/components/ui/Button';
import { FullScreenSpinner } from '@/components/common';
import { LanguageSwitch } from '@/components/common/LanguageSwitch';
import { useI18n } from '@/i18n';

const MIN_PASSWORD = 6;

type Status = 'checking' | 'ready' | 'invalid' | 'done';

/** Lee `#error_description=...` que Supabase añade cuando el enlace venció o es inválido. */
function readLinkError(): string | null {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash.replace(/^#/, '');
  const params = new URLSearchParams(hash || window.location.search);
  const desc = params.get('error_description') ?? params.get('error');
  return desc ? desc.replace(/\+/g, ' ') : null;
}

/**
 * Destino del enlace de recuperación (ForgotPasswordPage → `redirectTo`).
 * Supabase abre una sesión temporal desde el enlace del correo (evento
 * `PASSWORD_RECOVERY`); con ella el alumno fija su nueva contraseña.
 */
export function ResetPasswordPage() {
  const navigate = useNavigate();
  const configured = isSupabaseConfigured();
  const { t } = useI18n();

  const [status, setStatus] = useState<Status>('checking');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!configured) return;
    const sb = getSupabase();
    if (!sb) return;

    if (readLinkError()) {
      setStatus('invalid');
      return;
    }

    let cancelled = false;
    const {
      data: { subscription },
    } = sb.auth.onAuthStateChange((event, session) => {
      if (cancelled) return;
      if (event === 'PASSWORD_RECOVERY' || session) {
        setStatus((s) => (s === 'done' ? s : 'ready'));
      }
    });

    // `getSession` espera a que el cliente procese el token del enlace.
    void sb.auth.getSession().then(({ data }) => {
      if (cancelled) return;
      setStatus((s) => {
        if (s !== 'checking') return s;
        return data.session ? 'ready' : 'invalid';
      });
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, [configured]);

  useEffect(() => {
    if (status !== 'done') return;
    const t = window.setTimeout(() => {
      navigate('/dashboard', { replace: true });
    }, 2000);
    return () => window.clearTimeout(t);
  }, [status, navigate]);

  if (!configured) {
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-12 text-center">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          {t.auth.resetTitle}
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {t.auth.resetDemoUnavailable}
        </p>
        <p className="mt-8 text-sm">
          <Link to="/" className="font-medium text-brand-600 hover:text-brand-700">
            {t.common.backHome}
          </Link>
        </p>
      </main>
    );
  }

  if (status === 'checking') {
    return <FullScreenSpinner label={t.auth.verifyingLink} />;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage(null);
    if (password.length < MIN_PASSWORD) {
      setErrorMessage(t.auth.passwordTooShort(MIN_PASSWORD));
      return;
    }
    if (password !== confirm) {
      setErrorMessage(t.auth.passwordsDontMatch);
      return;
    }
    const sb = getSupabase();
    if (!sb) return;
    setSubmitting(true);
    try {
      const { error } = await sb.auth.updateUser({ password });
      if (error) {
        setErrorMessage(mapAuthError(error));
        return;
      }
      setPassword('');
      setConfirm('');
      setStatus('done');
    } catch (err) {
      setErrorMessage(mapAuthError(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-12">
      <div className="absolute right-4 top-4">
        <LanguageSwitch />
      </div>
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          {t.auth.newPasswordTitle}
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {status === 'invalid'
            ? t.auth.linkInvalidSubtitle
            : t.auth.choosePassword}
        </p>
      </div>

      {status === 'invalid' ? (
        <div
          className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-950"
          role="alert"
        >
          <p>
            {t.auth.linkExpired}
          </p>
          <Link
            to="/forgot-password"
            className="mt-3 inline-block font-semibold text-amber-900 underline underline-offset-2 hover:text-amber-950"
          >
            {t.auth.requestNewLink}
          </Link>
        </div>
      ) : status === 'done' ? (
        <div
          className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-sm text-emerald-900"
          role="status"
        >
          <p className="font-medium">{t.auth.passwordUpdated}</p>
          <p className="mt-1">{t.auth.redirectingToPanel}</p>
          <Button
            type="button"
            className="mt-4"
            onClick={() => navigate('/dashboard', { replace: true })}
          >
            {t.auth.goToPanel}
          </Button>
        </div>
      ) : (
        <>
          {errorMessage ? (
            <div
              className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900"
              role="alert"
            >
              {errorMessage}
            </div>
          ) : null}
          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div>
              <label
                htmlFor="reset-password"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                {t.auth.newPassword}
              </label>
              <input
                id="reset-password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(ev) => setPassword(ev.target.value)}
                className="focus-ring w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 shadow-sm"
                required
                minLength={MIN_PASSWORD}
              />
            </div>
            <div>
              <label
                htmlFor="reset-password-confirm"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                {t.auth.repeatPassword}
              </label>
              <input
                id="reset-password-confirm"
                type="password"
                autoComplete="new-password"
                value={confirm}
                onChange={(ev) => setConfirm(ev.target.value)}
                className="focus-ring w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 shadow-sm"
                required
                minLength={MIN_PASSWORD}
              />
            </div>
            <Button
              type="submit"
              className="w-full"
              size="lg"
              loading={submitting}
            >
              {t.auth.savePassword}
            </Button>
          </form>
        </>
      )}

      <p className="mt-8 text-center text-sm text-slate-500">
        <Link to="/login" className="font-medium text-brand-600 hover:text-brand-700">
          {t.auth.backToSignIn}
        </Link>
      </p>
    </main>
  );
}
