import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { getSupabase } from '@/lib/supabase/client';
import { applyBrandTheme } from '@/config/brand';
import './styles/index.css';

applyBrandTheme();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 1000 * 30,
      retry: 1,
    },
    mutations: {
      retry: 0,
    },
  },
});

// Al cerrar sesión o cambiar de cuenta, vaciamos la caché: las claves de
// notas, progreso, perfil o hilos del mentor no incluyen al usuario, y en un
// equipo compartido el siguiente alumno vería datos del anterior.
const supabase = getSupabase();
if (supabase) {
  let lastUserId: string | null | undefined;
  supabase.auth.onAuthStateChange((_event, session) => {
    const userId = session?.user?.id ?? null;
    if (lastUserId !== undefined && userId !== lastUserId) {
      void queryClient.resetQueries();
    }
    lastUserId = userId;
  });
}

const rootEl = document.getElementById('root');
if (!rootEl) throw new Error('Root container #root not found');

createRoot(rootEl).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
);
