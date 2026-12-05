import { Pin, Sparkles, TextSelect, NotebookPen } from 'lucide-react';
import type { NoteSource } from '@/types/notes';
import { cn } from '@/lib/utils/cn';
import { useI18n } from '@/i18n';

export type NotesFilterValue =
  | 'all'
  | 'pinned'
  | NoteSource;

interface Props {
  value: NotesFilterValue;
  onChange: (value: NotesFilterValue) => void;
  className?: string;
}

const FILTERS: Array<{
  id: NotesFilterValue;
  Icon?: typeof Pin;
}> = [
  { id: 'all' },
  { id: 'pinned', Icon: Pin },
  { id: 'manual', Icon: NotebookPen },
  { id: 'selection', Icon: TextSelect },
  { id: 'ai', Icon: Sparkles },
];

export function NotesFilter({ value, onChange, className }: Props) {
  const { t } = useI18n();
  return (
    <div
      role="tablist"
      aria-label={t.notes.filtersAria}
      className={cn(
        'scrollbar-thin flex gap-1.5 overflow-x-auto pb-1',
        className,
      )}
    >
      {FILTERS.map(({ id, Icon }) => {
        const isActive = id === value;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(id)}
            className={cn(
              'focus-ring inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition',
              isActive
                ? 'border-brand-300 bg-brand-50 text-brand-700'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50',
            )}
          >
            {Icon ? <Icon className="h-3 w-3" aria-hidden /> : null}
            {t.notes.filters[id]}
          </button>
        );
      })}
    </div>
  );
}
