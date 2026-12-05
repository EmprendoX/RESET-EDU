import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { LanguageSwitch } from '@/components/common/LanguageSwitch';
import { useI18n } from '@/i18n';

export function NotFoundPage() {
  const { t } = useI18n();
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-6 px-6 py-16 text-center">
      <div className="absolute right-4 top-4">
        <LanguageSwitch />
      </div>
      <p className="text-sm font-medium text-brand-600">404</p>
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">
        {t.notFound.title}
      </h1>
      <p className="text-sm text-slate-500">
        {t.notFound.description}
      </p>
      <Link to="/">
        <Button variant="outline">{t.common.backHome}</Button>
      </Link>
    </main>
  );
}
