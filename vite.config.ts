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

/** Pone nombre y descripción de la academia en index.html (buscadores, redes). */
function academyHtml(mode: string): Plugin {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const name = env.VITE_ACADEMY_NAME?.trim();
  const description = env.VITE_ACADEMY_DESCRIPTION?.trim();
  return {
    name: 'academy-html',
    transformIndexHtml(html) {
      let out = html;
      if (name) {
        out = out.replace(/<title>[^<]*<\/title>/, () => `<title>${escapeHtml(name)}</title>`);
      }
      if (description) {
        out = out.replace(
          /(<meta\s+name="description"\s+content=")[^"]*(")/,
          (_m, open: string, close: string) =>
            `${open}${escapeHtml(description)}${close}`,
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
