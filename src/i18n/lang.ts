import { create } from 'zustand';

/** Idiomas de la academia. El español es el idioma base. */
export type Lang = 'es' | 'en';

export const LANGS: readonly Lang[] = ['es', 'en'];

/** Nombre de cada idioma en su propio idioma (para el botón ES/EN). */
export const LANG_NATIVE_NAMES: Record<Lang, string> = {
  es: 'Español',
  en: 'English',
};

/** Formato de fechas, números y precios de cada idioma. */
export const LANG_LOCALES: Record<Lang, string> = {
  es: 'es-MX',
  en: 'en-US',
};

const STORAGE_KEY = 'reset-edu:lang';

export function isLang(v: unknown): v is Lang {
  return v === 'es' || v === 'en';
}

/**
 * Idioma inicial: el que el visitante eligió antes (guardado en su
 * navegador); si nunca eligió, el de su computadora o celular; si no es
 * español ni inglés, español.
 */
function detectInitialLang(): Lang {
  if (typeof window === 'undefined') return 'es';
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (isLang(saved)) return saved;
  } catch {
    // Sin acceso a localStorage (modo privado estricto): seguimos.
  }
  const prefs =
    typeof navigator !== 'undefined'
      ? navigator.languages?.length
        ? navigator.languages
        : [navigator.language]
      : [];
  for (const p of prefs) {
    const base = (p ?? '').toLowerCase().slice(0, 2);
    if (isLang(base)) return base;
  }
  return 'es';
}

interface LangStore {
  lang: Lang;
  setLang: (lang: Lang) => void;
}

export const useLangStore = create<LangStore>((set) => ({
  lang: detectInitialLang(),
  setLang: (lang) => {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Si no se puede guardar, el cambio dura mientras la pestaña esté abierta.
    }
    set({ lang });
  },
}));
