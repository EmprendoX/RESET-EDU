import { LANGS, LANG_NATIVE_NAMES, useI18n } from '@/i18n';
import { cn } from '@/lib/utils/cn';

interface Props {
  className?: string;
}

/** Botón ES / EN. La elección se guarda en el navegador del visitante. */
export function LanguageSwitch({ className }: Props) {
  const { lang, setLang, t } = useI18n();
  return (
    <div
      role="group"
      aria-label={t.language.switcherLabel}
      className={cn(
        'inline-flex shrink-0 rounded-lg border border-slate-200 bg-white p-0.5 text-xs font-semibold shadow-sm',
        className,
      )}
    >
      {LANGS.map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          title={LANG_NATIVE_NAMES[l]}
          aria-label={LANG_NATIVE_NAMES[l]}
          aria-pressed={lang === l}
          onClick={() => setLang(l)}
          className={cn(
            'focus-ring rounded-md px-2 py-1 transition',
            lang === l
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
          )}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
