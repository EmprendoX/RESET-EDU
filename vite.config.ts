import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Dirección pública del sitio: la de Netlify al publicar, o VITE_PUBLIC_APP_URL. */
function siteUrl(env: Record<string, string>): string | null {
  const raw = (process.env.URL || env.VITE_PUBLIC_APP_URL || '').trim();
  try {
    const u = new URL(raw);
    return u.protocol === 'https:' ? u.origin : null;
  } catch {
    return null;
  }
}

/** Reemplaza el `content` de una etiqueta <meta> (por name o property). */
function setMeta(html: string, attr: 'name' | 'property', key: string, value: string) {
  const re = new RegExp(`(<meta\\s+${attr}="${key}"\\s+content=")[^"]*(")`);
  return html.replace(re, (_m, open: string, close: string) => `${open}${escapeHtml(value)}${close}`);
}

/**
 * Pone nombre y descripción de la academia en index.html (buscadores, redes)
 * y deja con dirección completa la imagen de la vista previa al compartir.
 */
function academyHtml(mode: string): Plugin {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const name = env.VITE_ACADEMY_NAME?.trim();
  const description = env.VITE_ACADEMY_DESCRIPTION?.trim();
  const origin = siteUrl(env);
  return {
    name: 'academy-html',
    transformIndexHtml(html) {
      let out = html;
      if (name) {
        out = out.replace(/<title>[^<]*<\/title>/, () => `<title>${escapeHtml(name)}</title>`);
        out = setMeta(out, 'property', 'og:site_name', name);
        out = setMeta(out, 'property', 'og:title', name);
      }
      if (description) {
        out = setMeta(out, 'name', 'description', description);
        out = setMeta(out, 'property', 'og:description', description);
      }
      if (origin) {
        out = out.replace(
          /(<meta\s+property="og:image"\s+content=")(\/[^"]*)(")/,
          (_m, open: string, p: string, close: string) =>
            `${open}${escapeHtml(origin + p)}${close}`,
        );
        out = out.replace(
          '<meta property="og:type"',
          `<meta property="og:url" content="${escapeHtml(origin + '/')}" />\n    <meta property="og:type"`,
        );
      }
      return out;
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), academyHtml(mode)],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    open: false,
  },
  build: {
    chunkSizeWarningLimit: 800,
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'react-pdf': ['react-pdf', 'pdfjs-dist'],
          'react-query': ['@tanstack/react-query'],
        },
      },
    },
  },
}));
