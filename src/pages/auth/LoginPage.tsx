import { useEffect, useState } from 'react';
import {
  Link,
  Navigate,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { env } from '@/config/env';
import { brand } from '@/config/brand';
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase/client';
import { getSafeNextParam } from '@/lib/auth/loginRedirect';
import { mapAuthError } from '@/lib/auth/mapAuthError';
import { Button } from '@/components/ui/Button';
import { FullScreenSpinner } from '@/components/common';
import { LanguageSwitch } from '@/components/common/LanguageSwitch';
import { useI18n } from '@/i18n';

type Mode = 'signin' | 'signup';

const MIN_PASSWORD = 6;

export function LoginPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAuthenticated, authReady } = useAuth();
  const { t } = useI18n();

  const [mode, setMode] = useState<Mode>(() =>
    searchParams.get('registro') === '1' ? 'signup' : 'signin',
  );
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [infoMessage, setInfoMessage] = useState<string | null>(() =>
    searchParams.get('signedOut') === '1' ? t.common.signedOut : null,
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const nextParam = searchParams.get('next');
  const targetPath = getSafeNextParam(nextParam);

  useEffect(() => {
    if (searchParams.get('signedOut') !== '1') return;
    const next = new URLSearchParams(searchParams);
    next.delete('signedOut');
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams]);

  if (!isSupabaseConfigured()) {
    return <Navigate to="/" replace />;
  }

  if (!authReady) {
    return <FullScreenSpinner label={t.common.loadingSession} />;
  }

  if (isAuthenticated) {
    return <Navigate to={targetPath} replace />;
  }

  function validateForm(): string | null {
    if (mode === 'signup' && fullName.trim().length < 2) {
      return t.auth.nameRequired;
    }
    const e = email.trim();
    if (!e || !e.includes('@')) {
      return t.auth.invalidEmail;
    }
    if (password.length < MIN_PASSWORD) {
      return t.auth.passwordTooShort(MIN_PASSWORD);
    }
    return null;
  }

  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);
    const v = validateForm();
    if (v) {
      setErrorMessage(v);
      return;
    }
    const sb = getSupabase();
    if (!sb) return;
    setSubmitting(true);
    try {
      const { error } = await sb.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        setErrorMessage(mapAuthError(error));
        return;
      }
      setInfoMessage(t.auth.signedIn);
      navigate(targetPath, { replace: true });
    } catch (err) {
      setErrorMessage(mapAuthError(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSignUp(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);
    const v = validateForm();
    if (v) {
      setErrorMessage(v);
      return;
    }
    const sb = getSupabase();
    if (!sb) return;
    setSubmitting(true);
    try {
      // Sin `VITE_PUBLIC_APP_URL` válido, el mail usa el mismo origen que esta pestaña (local vs prod).
      const base = (env.publicAppOrigin ?? window.location.origin).replace(
        /\/$/,
        '',
      );
      const redirect = `${base}/login`;
      const { data, error } = await sb.auth.signUp({
        email: email.trim(),
        password,
        // El nombre llega al perfil del alumno (trigger handle_new_user).
        options: {
          emailRedirectTo: redirect,
          data: { full_name: fullName.trim() },
        },
      });
      if (error) {
        setErrorMessage(mapAuthError(error));
        return;
      }
      // Con confirmación de correo activa, Supabase no devuelve error si el
      // correo ya existe: responde un usuario sin identidades y no envía nada.
      if (data.user && data.user.identities?.length === 0) {
        setErrorMessage(t.auth.accountExists);
        setMode('signin');
        setPassword('');
        return;
      }
      if (data.session) {
        setInfoMessage(t.auth.accountCreated);
        // Onboarding (FR-006): si el usuario no especificó destino, llevamos al
        // perfil de negocio para que la IA pueda personalizar respuestas.
        const destination =
          nextParam && targetPath !== '/dashboard'
            ? targetPath
            : '/mi-negocio?onboarding=1';
        navigate(destination, { replace: true });
        return;
      }
      let confirmMsg = t.auth.confirmEmail;
      if (
        import.meta.env.DEV &&
        (base.includes('localhost') || base.includes('127.0.0.1'))
      ) {
        confirmMsg +=
          ' El enlace del correo apuntará a este origen (localhost) salvo que definas VITE_PUBLIC_APP_URL en .env.local con tu URL https de producción y esté permitida en Supabase → Redirect URLs.';
      }
      setInfoMessage(confirmMsg);
      setPassword('');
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
        <Link to="/" className="mb-6 inline-block" aria-label={brand.name}>
          <img src={brand.logoUrl} alt={brand.name} className="mx-auto h-10 w-auto" />
        </Link>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          {mode === 'signin' ? t.auth.signInTitle : t.auth.signUpTitle}
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {mode === 'signin' ? t.auth.signInSubtitle : t.auth.signUpSubtitle}
        </p>
      </div>

      <div className="mb-4 flex rounded-xl border border-slate-200 bg-slate-50 p-1">
        <button
          type="button"
          className={`flex-1 rounded-lg py-2 text-sm font-medium transition ${
            mode === 'signin'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
          onClick={() => {
            setMode('signin');
            setErrorMessage(null);
            setInfoMessage(null);
          }}
        >
          {t.auth.signInTab}
        </button>
        <button
          type="button"
          className={`flex-1 rounded-lg py-2 text-sm font-medium transition ${
            mode === 'signup'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
          onClick={() => {
            setMode('signup');
            setErrorMessage(null);
            setInfoMessage(null);
          }}
        >
          {t.auth.signUpTab}
        </button>
      </div>

      {infoMessage ? (
        <div
          className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
          role="status"
        >
          {infoMessage}
        </div>
      ) : null}

      {errorMessage ? (
        <div
          className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900"
          role="alert"
        >
          {errorMessage}
        </div>
      ) : null}

      <form
        onSubmit={mode === 'signin' ? handleSignIn : handleSignUp}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        {mode === 'signup' ? (
          <div>
            <label
              htmlFor="login-name"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              {t.auth.fullName}
            </label>
            <input
              id="login-name"
              type="text"
              autoComplete="name"
              value={fullName}
              onChange={(ev) => setFullName(ev.target.value)}
              className="focus-ring w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 shadow-sm"
              required
              minLength={2}
              maxLength={120}
            />
          </div>
        ) : null}
        <div>
          <label
            htmlFor="login-email"
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            {t.auth.email}
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(ev) => setEmail(ev.target.value)}
            className="focus-ring w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 shadow-sm"
            required
          />
        </div>
        <div>
          <label
            htmlFor="login-password"
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            {t.auth.password}
          </label>
          <input
            id="login-password"
            type="password"
            autoComplete={
              mode === 'signin' ? 'current-password' : 'new-password'
            }
            value={password}
            onChange={(ev) => setPassword(ev.target.value)}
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
          {mode === 'signin' ? t.auth.signInButton : t.auth.signUpButton}
        </Button>

        {mode === 'signin' ? (
          <p className="text-center text-xs text-slate-500">
            <Link
              to="/forgot-password"
              className="font-medium text-brand-600 hover:text-brand-700"
            >
              {t.auth.forgotLink}
            </Link>
          </p>
        ) : null}
      </form>

      <p className="mt-8 text-center text-sm text-slate-500">
        <Link to="/" className="font-medium text-brand-600 hover:text-brand-700">
          {t.common.backHome}
        </Link>
      </p>
    </main>
  );
}
