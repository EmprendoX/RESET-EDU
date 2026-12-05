import { es, type Dictionary } from './es';
import { en } from './en';
import { LANG_LOCALES, useLangStore, type Lang } from './lang';

export type { Dictionary } from './es';
export {
  LANGS,
  LANG_NATIVE_NAMES,
  LANG_LOCALES,
  isLang,
  useLangStore,
  type Lang,
} from './lang';

export const DICTIONARIES: Record<Lang, Dictionary> = { es, en };

/**
 * Idioma actual y sus textos, dentro de un componente:
 *
 *   const { t, lang, setLang, locale } = useI18n();
 *   <h1>{t.catalog.title}</h1>
 *
 * El componente se vuelve a pintar solo cuando el visitante cambia de idioma.
 */
export function useI18n() {
  const lang = useLangStore((s) => s.lang);
  const setLang = useLangStore((s) => s.setLang);
  return { lang, setLang, t: DICTIONARIES[lang], locale: LANG_LOCALES[lang] };
}

/** Lo mismo fuera de componentes (funciones de apoyo, mensajes de error). */
export function getI18n() {
  const lang = useLangStore.getState().lang;
  return { lang, t: DICTIONARIES[lang], locale: LANG_LOCALES[lang] };
}
