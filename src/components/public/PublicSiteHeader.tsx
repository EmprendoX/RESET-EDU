import { Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/Button';
import { LanguageSwitch } from '@/components/common/LanguageSwitch';
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase/client';
import { useState } from 'react';
import { brand } from '@/config/brand';
import { useI18n } from '@/i18n';

/**
 * Navegación mínima para páginas públicas (catálogo, detalle de curso).
 */
export function PublicSiteHeader() {
  const { user, isAuthenticated, authReady } = useAuth();
  const { t } = useI18n();
  const [signingOut, setSigningOut] = useState(false);
  const supabaseMode = isSupabaseConfigured();

  async function handleSignOut() {
    const sb = getSupabase();
    if (!sb) return;
    setSigningOut(true);
    try {
      await sb.auth.signOut();
      window.location.assign('/?signedOut=1');
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <header className="border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4">
        <Link
          to="/"
          className="min-w-0 truncate text-sm font-semibold text-slate-900 hover:text-brand-700"
        >
          {brand.name}
        </Link>
        <nav className="flex shrink-0 items-center gap-2 text-sm sm:gap-3">
          <Link
            to="/cursos"
            className="font-medium text-slate-600 transition hover:text-slate-900"
          >
            {t.common.courses}
          </Link>
          {authReady && isAuthenticated ? (
            <>
              <Link
                to="/dashboard"
                className="whitespace-nowrap font-medium text-slate-600 transition hover:text-slate-900"
              >
                {t.header.myClassroom}
              </Link>
              {user.role === 'course_admin' || user.role === 'superadmin' ? (
                <Link
                  to="/admin"
                  className="hidden font-medium text-slate-600 transition hover:text-slate-900 sm:inline"
                >
                  {t.header.admin}
                </Link>
              ) : null}
              {supabaseMode ? (
                // En celular no cabe: se sale desde la portada o el panel.
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  className="hidden h-8 sm:inline-flex"
                  onClick={() => void handleSignOut()}
                  disabled={signingOut}
                >
                  {signingOut ? t.header.signingOut : t.header.signOut}
                </Button>
              ) : null}
            </>
          ) : (
            <>
              {supabaseMode ? (
                <Link to="/login">
                  <Button
                    type="button"
                    size="sm"
                    variant="primary"
                    className="h-8 whitespace-nowrap"
                  >
                    {t.header.signIn}
                  </Button>
                </Link>
              ) : (
                <Link
                  to="/dashboard"
                  className="whitespace-nowrap font-medium text-brand-600 hover:text-brand-800"
                >
                  {t.header.demoEnter}
                </Link>
              )}
            </>
          )}
          <LanguageSwitch />
        </nav>
      </div>
    </header>
  );
}
