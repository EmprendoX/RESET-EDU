import { useEffect } from 'react';
import { AppRouter } from './router';
import { useI18n } from '@/i18n';
import { getBrandTexts } from '@/config/brand';

export default function App() {
  const { lang } = useI18n();

  // Idioma de la página (lectores de pantalla, traductor del navegador) y
  // descripción para buscadores, según el idioma elegido.
  useEffect(() => {
    document.documentElement.lang = lang;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', getBrandTexts(lang).description);
  }, [lang]);

  return <AppRouter />;
}
