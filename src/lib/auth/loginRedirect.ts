/**
 * Construye URL de login con destino post-auth. `pathname` debe incluir leading `/`.
 */
export function buildLoginUrl(pathname: string, search = ''): string {
  const full = `${pathname}${search}`;
  return `/login?next=${encodeURIComponent(full)}`;
}

const DEFAULT_AFTER_LOGIN = '/dashboard';

const SAFE_BASE_ORIGIN = 'https://reset-edu.invalid';

/**
 * Evita open redirect: solo rutas relativas internas que empiezan por `/`.
 * Rechaza `//host`, `/\host` (los navegadores tratan `\` como `/`), esquemas y
 * caracteres de control; ante cualquier duda vuelve a `/dashboard`.
 */
export function getSafeNextParam(next: string | null | undefined): string {
  if (!next || typeof next !== 'string') return DEFAULT_AFTER_LOGIN;
  const t = next.trim();
  if (!t.startsWith('/') || t.startsWith('//')) return DEFAULT_AFTER_LOGIN;
  if (t.includes('\\') || t.includes('://')) return DEFAULT_AFTER_LOGIN;
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f]/.test(t)) return DEFAULT_AFTER_LOGIN;
  try {
    const url = new URL(t, SAFE_BASE_ORIGIN);
    if (url.origin !== SAFE_BASE_ORIGIN) return DEFAULT_AFTER_LOGIN;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return DEFAULT_AFTER_LOGIN;
  }
}
